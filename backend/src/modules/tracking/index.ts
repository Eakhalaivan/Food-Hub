import { Router, Request, Response } from "express";
import { Order, OrderItem, Delivery, Restaurant, User } from "../../database";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

router.get("/order/:orderId", async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    let order: any = null;
    const numericId = parseInt(orderId as string, 10);

    if (!isNaN(numericId)) {
      order = await Order.findByPk(numericId, {
        include: [
          { model: OrderItem, as: "orderItems" },
          { model: Delivery, as: "delivery" },
          { model: Restaurant },
        ],
      });
    }

    if (!order) {
      order = await Order.findOne({
        where: { order_number: orderId },
        include: [
          { model: OrderItem, as: "orderItems" },
          { model: Delivery, as: "delivery" },
          { model: Restaurant },
        ],
      });
    }

    // If order is a simulated/demo order (such as 1042 or not yet in DB), provide active simulated tracking
    if (!order) {
      order = {
        id: orderId,
        order_number: `FH-2026-${orderId}`,
        first_name: "Tomato",
        last_name: "Customer",
        email: "user@tomato.com",
        phone: "+91 98765 43210",
        address: "123 Anna Salai, T. Nagar",
        city: "Chennai",
        state: "Tamil Nadu",
        pincode: "600017",
        payment_method: "UPI (Google Pay)",
        payment_status: "Completed",
        subtotal: 350.0,
        delivery_fee: 40.0,
        discount: 50.0,
        tax: 17.5,
        total_amount: 357.5,
        status: "PICKED_UP",
        delivery_otp: "4821",
        estimated_delivery: "18-22 mins",
        estimated_prep_time: 20,
        Restaurant: {
          id: 1,
          name: "FoodHub Gourmet Kitchen",
          address: "Anna Nagar West, Chennai, TN",
        },
        orderItems: [
          { id: 1, item_name: "Royal Dum Handi Biryani", quantity: 1, price: 280, total: 280 },
          { id: 2, item_name: "Garlic Butter Naan (2 pcs)", quantity: 2, price: 60, total: 120 },
        ],
        delivery: {
          id: 1,
          driver_id: 1,
          status: "PICKED_UP",
          driver: {
            name: "Alex Thunder",
            phone: "+91 91234 56780",
            rating: "4.9 ⭐",
            vehicle: "Hero Electric Flash (KA-04-EA-4821)",
          },
        },
      };
    }

    const s = ((order.status as string) || "PICKED_UP").toUpperCase();
    const stages = [
      { key: "NEW", label: "Order Received", desc: "Order confirmed by customer", done: true },
      {
        key: "ACCEPTED",
        label: "Accepted by Restaurant",
        desc: "Kitchen verified and scheduled",
        done: ["ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "PICKED_UP", "DELIVERED", "CONFIRMED", "INKITCHEN", "READYFORPICKUP", "DRIVERASSIGNED", "OUTFORDELIVERY"].includes(s),
      },
      {
        key: "PREPARING",
        label: "Preparing in Kitchen",
        desc: "Chef is handcrafting your meal",
        done: ["PREPARING", "READY_FOR_PICKUP", "PICKED_UP", "DELIVERED", "INKITCHEN", "READYFORPICKUP", "DRIVERASSIGNED", "OUTFORDELIVERY"].includes(s),
      },
      {
        key: "READY_FOR_PICKUP",
        label: "Order Packed & Ready",
        desc: "Awaiting delivery partner pickup",
        done: ["READY_FOR_PICKUP", "PICKED_UP", "DELIVERED", "READYFORPICKUP", "DRIVERASSIGNED", "OUTFORDELIVERY"].includes(s),
      },
      {
        key: "PICKED_UP",
        label: "Picked Up by Rider",
        desc: "Driver is on the way to your door",
        done: ["PICKED_UP", "DELIVERED", "OUTFORDELIVERY"].includes(s),
      },
      {
        key: "DELIVERED",
        label: "Delivered",
        desc: "Delivered with secure OTP handshake",
        done: s === "DELIVERED",
      },
    ];

    return sendSuccess(res, {
      order,
      stages,
      currentStatus: order.status,
      deliveryOtp: order.delivery_otp,
      estimatedDelivery: order.estimated_delivery,
      simulatedLocation: {
        lat: 13.0827 + (Math.random() * 0.01 - 0.005),
        lng: 80.2707 + (Math.random() * 0.01 - 0.005),
      },
    });
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
