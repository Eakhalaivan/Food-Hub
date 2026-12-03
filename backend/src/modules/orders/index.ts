import { Router, Request, Response } from "express";
import { Order, OrderItem, Item, Delivery, Payment, OrderStatusHistory, User, Restaurant, sequelize } from "../../database";
import { verifyToken, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";
import { orderLifecycleService, UserContext } from "./orderLifecycle.service";
import { realtimeService } from "../../sockets";

const router = Router();

// Helper to extract actor from request
function getActorContext(req: Request): UserContext {
  const authReq = req as AuthenticatedRequest;
  if (authReq.user) {
    return {
      id: authReq.user.id,
      role: authReq.user.role as any,
      restaurant_id: authReq.user.restaurant_id,
    };
  }
  // Fallback support for dashboard client headers or body
  const role = (req.headers["x-user-role"] || req.body?.actorRole || "admin") as any;
  const id = Number(req.headers["x-user-id"] || req.body?.actorId || 1);
  return { id, role };
}

// List orders
router.get("/", async (req: Request, res: Response) => {
  try {
    const { customer_id, restaurant_id, status, driver_id, search } = req.query;
    const where: any = {};

    if (customer_id) where.customer_id = customer_id;
    if (restaurant_id) where.restaurant_id = restaurant_id;
    if (driver_id) where.driver_id = driver_id;

    if (status && status !== "ALL") {
      const norm = orderLifecycleService.normalizeStatus(status as string);
      where.status = norm;
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: OrderItem, as: "orderItems" },
        { model: Delivery, as: "delivery" },
        { model: Payment, as: "payments" },
      ],
      order: [["id", "DESC"]],
    });

    return sendSuccess(res, orders);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Single order with complete associations
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const order = await Order.findByPk(req.params.id as any, {
      include: [
        { model: OrderItem, as: "orderItems" },
        { model: Delivery, as: "delivery" },
        { model: Payment, as: "payments" },
        { model: OrderStatusHistory, as: "statusHistory" },
      ],
    });
    if (!order) return sendError(res, "Order not found", 404);
    return sendSuccess(res, order);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Tax Invoice generation
router.get("/:id/invoice", async (req: Request, res: Response) => {
  try {
    const order = await Order.findByPk(req.params.id as any, {
      include: [
        { model: OrderItem, as: "orderItems" },
        { model: Delivery, as: "delivery" },
        { model: Payment, as: "payments" },
      ],
    });
    if (!order) return sendError(res, "Order not found", 404);

    const restaurant = await Restaurant.findByPk(order.restaurant_id || 1);

    const taxAmount = Number(order.tax || 0);
    const halfTax = Number((taxAmount / 2).toFixed(2));

    const invoice = {
      invoiceNumber: `INV-FH-${order.id}-${new Date(order.createdAt).getFullYear()}`,
      orderId: order.id,
      orderDate: order.createdAt,
      status: order.status,
      restaurant: {
        id: restaurant?.id || 1,
        name: restaurant?.name || "FoodHub Kitchen",
        address: restaurant?.address || "100 Ft Rd, Indiranagar, Bengaluru",
        city: restaurant?.city || "Bengaluru",
        phone: restaurant?.phone || "+91 80 4012 3456",
        gstin: (restaurant as any)?.gst_number || "29AABCU9603R1ZM",
        fssai: (restaurant as any)?.fssai_license || "11223344556677",
      },
      customer: {
        name: `${order.first_name} ${order.last_name}`.trim(),
        phone: order.phone,
        email: order.email,
        deliveryAddress: `${order.address}, ${order.city}, ${order.state} - ${order.pincode}`,
      },
      items: (order.orderItems || []).map((oi: any) => {
        const qty = Number(oi.quantity || 1);
        const rate = Number(oi.unit_price ?? oi.price ?? 0);
        const tot = Number(oi.total_price ?? (rate * qty));
        return {
          itemId: oi.item_id || oi.id,
          name: oi.name || "Food Item",
          quantity: qty,
          unitPrice: rate,
          total: tot,
        };
      }),
      pricing: {
        subtotal: Number(order.subtotal),
        deliveryFee: Number(order.delivery_fee),
        discount: Number(order.discount || 0),
        couponCode: order.coupon_code || null,
        tipAmount: Number(order.tip_amount || 0),
        cgst: halfTax,
        sgst: halfTax,
        totalTax: taxAmount,
        grandTotal: Number(order.total_amount),
      },
      payment: {
        method: order.payment_method,
        status: order.payment_status,
        transactionId: order.payments?.[0]?.transaction_id || `TXN-FH-${order.id}`,
        paidAt: order.payments?.[0]?.createdAt || order.createdAt,
      },
    };

    return sendSuccess(res, invoice, "Invoice generated successfully");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Reorder items
router.post("/:id/reorder", async (req: Request, res: Response) => {
  try {
    const order = await Order.findByPk(req.params.id as any, {
      include: [{ model: OrderItem, as: "orderItems" }],
    });
    if (!order) return sendError(res, "Original order not found", 404);

    const reorderItems = [];
    for (const oi of order.orderItems || []) {
      const liveItem = await Item.findByPk(oi.item_id);
      reorderItems.push({
        id: oi.item_id,
        name: oi.name,
        price: liveItem ? Number(liveItem.price) : Number(oi.unit_price),
        image: liveItem ? liveItem.image : "",
        is_available: liveItem ? (liveItem as any).availability ?? true : false,
        quantity: oi.quantity,
      });
    }

    return sendSuccess(res, {
      orderId: order.id,
      restaurantId: order.restaurant_id,
      items: reorderItems,
    }, "Reorder items retrieved successfully");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Order history timeline
router.get("/:id/history", async (req: Request, res: Response) => {
  try {
    const history = await OrderStatusHistory.findAll({
      where: { order_id: req.params.id },
      order: [["id", "ASC"]],
    });
    return sendSuccess(res, history);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Create order
router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      payment_method,
      items,
      customer_id,
      restaurant_id = 1,
      notes,
      discount_amount = 0,
    } = req.body;

    if (!first_name || !email || !phone || !address || !items || items.length === 0) {
      return sendError(res, "All customer details and items are required", 400);
    }

    // Process inside database transaction
    const createdOrder = await sequelize.transaction(async (t) => {
      let subtotal = 0;
      const orderItemsData: any[] = [];

      for (const it of items) {
        const itemId = it.id || it.item_id;
        const dbItem = itemId ? await Item.findByPk(itemId, { transaction: t }) : null;
        const price = dbItem ? Number(dbItem.price) : Number(it.price || 0);
        const quantity = Math.max(1, Number(it.quantity || 1));
        const total = price * quantity;
        subtotal += total;

        orderItemsData.push({
          item_id: itemId || null,
          item_name: it.item_name || it.name || dbItem?.name || "Delicious Item",
          price,
          quantity,
          total,
        });

        // Safe inventory decrement
        if (dbItem && dbItem.stock_quantity !== undefined) {
          await dbItem.update({
            stock_quantity: Math.max(0, dbItem.stock_quantity - quantity),
          }, { transaction: t });
        }
      }

      const delivery_fee = subtotal >= 500 ? 0 : 40;
      const tax = Math.round(subtotal * 0.05 * 100) / 100; // 5% GST
      const discount = Number(discount_amount || 0);
      const total_amount = Math.max(0, subtotal + delivery_fee + tax - discount);
      const delivery_otp = Math.floor(1000 + Math.random() * 9000).toString();
      const order_number = `FH-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

      const order = await Order.create({
        order_number,
        first_name: first_name.trim(),
        last_name: (last_name || "").trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: (city || "Bengaluru").trim(),
        state: (state || "Karnataka").trim(),
        pincode: (pincode || "560001").trim(),
        payment_method: payment_method || "COD",
        payment_status: payment_method === "COD" ? "Pending" : "Completed",
        subtotal,
        delivery_fee,
        discount,
        tax,
        total_amount,
        status: "NEW_ORDER",
        customer_id: customer_id || 1,
        restaurant_id: Number(restaurant_id) || 1,
        delivery_otp,
        notes: notes || "",
        estimated_delivery: "30-40 mins",
        estimated_prep_time: 25,
      }, { transaction: t });

      for (const od of orderItemsData) {
        await OrderItem.create({
          order_id: order.id,
          ...od,
        }, { transaction: t });
      }

      // Initial Delivery record
      await Delivery.create({
        order_id: order.id,
        driver_id: 1, // Default fleet pool
        status: "AVAILABLE",
        distance_km: 3.2,
        driver_fee: 55.0,
      }, { transaction: t });

      // Initial Payment record
      const txnId = `TXN_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
      await Payment.create({
        order_id: order.id,
        transaction_id: txnId,
        amount: total_amount,
        currency: "INR",
        method: payment_method || "COD",
        status: payment_method === "COD" ? "INITIATED" : "SUCCESS",
        idempotency_key: req.headers["idempotency-key"] as string || `idemp_${Date.now()}_${Math.random()}`,
      }, { transaction: t });

      // Initial Status History
      await OrderStatusHistory.create({
        order_id: order.id,
        status: "NEW_ORDER",
        notes: "Order placed by customer via checkout.",
        changed_by_user_id: customer_id || 1,
        changed_by_role: "customer",
      }, { transaction: t });

      return order;
    });

    const fullOrder = await Order.findByPk(createdOrder.id, {
      include: [
        { model: OrderItem, as: "orderItems" },
        { model: Delivery, as: "delivery" },
        { model: Payment, as: "payments" },
      ],
    });

    // Real-time broadcast: Immediately notify restaurant!
    realtimeService.emitToRestaurant(fullOrder?.restaurant_id || 1, "restaurant:new_order", {
      order: fullOrder,
      soundAlert: true,
      countdownSeconds: 120,
    });

    // Real-time broadcast: Notify admin!
    realtimeService.emitToAdmin("admin:order_created", {
      order: fullOrder,
    });

    return sendSuccess(res, fullOrder, "Order placed successfully", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Update order status via centralized lifecycle service
router.put("/:id/status", async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const { status, notes, estimatedPrepTime, rejectionReason, cancellationReason, deliveryOtp } = req.body;
    const actor = getActorContext(req);

    const updatedOrder = await orderLifecycleService.transitionOrder(
      orderId,
      status,
      actor,
      {
        notes,
        estimatedPrepTime: Number(estimatedPrepTime) || undefined,
        rejectionReason,
        cancellationReason,
        deliveryOtp,
      }
    );

    return sendSuccess(res, updatedOrder, `Order status updated to ${updatedOrder.status}`);
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

// Accept order (Restaurant action)
router.put("/:id/accept", async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const { estimatedPrepTime = 25 } = req.body;
    const actor = getActorContext(req);

    const updatedOrder = await orderLifecycleService.transitionOrder(
      orderId,
      "ACCEPTED",
      actor,
      { estimatedPrepTime: Number(estimatedPrepTime) }
    );

    return sendSuccess(res, updatedOrder, "Order accepted by kitchen");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

// Reject order (Restaurant action with mandatory reason)
router.put("/:id/reject", async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const { rejectionReason } = req.body;
    if (!rejectionReason?.trim()) {
      return sendError(res, "Rejection reason is required", 400);
    }
    const actor = getActorContext(req);

    const updatedOrder = await orderLifecycleService.transitionOrder(
      orderId,
      "REJECTED",
      actor,
      { rejectionReason }
    );

    return sendSuccess(res, updatedOrder, "Order rejected and customer refunded");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

// Cancel order
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const actor = getActorContext(req);
    const updatedOrder = await orderLifecycleService.transitionOrder(
      orderId,
      "CANCELLED",
      actor,
      { cancellationReason: req.body?.reason || "Cancelled by user" }
    );
    return sendSuccess(res, updatedOrder, "Order cancelled");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

export default router;
