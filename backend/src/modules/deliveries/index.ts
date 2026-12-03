import { Router, Request, Response } from "express";
import { Delivery, Order, OrderItem, User, DeliveryAssignment } from "../../database";
import { verifyToken, deliveryOnly, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";
import { deliveryAssignmentService } from "./deliveryAssignment.service";
import { orderLifecycleService, UserContext } from "../orders/orderLifecycle.service";
import { realtimeService } from "../../sockets";

const router = Router();

function getDriverActor(req: Request, fallbackDriverId: number = 1): UserContext {
  const authReq = req as AuthenticatedRequest;
  if (authReq.user) {
    return { id: authReq.user.id, role: "delivery" };
  }
  const id = Number(req.headers["x-user-id"] || req.body?.driver_id || fallbackDriverId);
  return { id, role: "delivery" };
}

// List deliveries
router.get("/", async (req: Request, res: Response) => {
  try {
    const { driver_id, status } = req.query;
    const where: any = {};
    if (driver_id) where.driver_id = driver_id;
    if (status && status !== "ALL") where.status = status;

    const deliveries = await Delivery.findAll({
      where,
      include: [
        {
          model: Order,
          include: [{ model: OrderItem, as: "orderItems" }],
        },
      ],
      order: [["id", "DESC"]],
    });

    return sendSuccess(res, deliveries);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Single delivery
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id as any, {
      include: [
        {
          model: Order,
          include: [{ model: OrderItem, as: "orderItems" }],
        },
      ],
    });
    if (!delivery) return sendError(res, "Delivery record not found", 404);
    return sendSuccess(res, delivery);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Toggle driver availability (Online/Offline)
router.put("/availability", async (req: Request, res: Response) => {
  try {
    const { driver_id = 1, is_online } = req.body;
    const driver = await User.findByPk(driver_id);
    if (!driver) return sendError(res, "Driver profile not found", 404);

    await driver.update({
      is_online: Boolean(is_online),
      is_available: Boolean(is_online),
    });

    realtimeService.emitToAdmin("admin:delivery_updated", {
      driverId: driver.id,
      driverName: driver.name,
      is_online: driver.is_online,
      event: "AVAILABILITY_CHANGED",
    });

    return sendSuccess(res, { is_online: driver.is_online }, `Driver is now ${is_online ? "ONLINE" : "OFFLINE"}`);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Accept assignment offer
router.post("/assignment/:id/accept", async (req: Request, res: Response) => {
  try {
    const assignmentId = Number(req.params.id);
    const { driver_id = 1 } = req.body;
    const result = await deliveryAssignmentService.acceptAssignment(assignmentId, Number(driver_id));
    return sendSuccess(res, result, "Delivery assignment accepted");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

// Reject assignment offer
router.post("/assignment/:id/reject", async (req: Request, res: Response) => {
  try {
    const assignmentId = Number(req.params.id);
    const { driver_id = 1, reason = "Rider rejected offer" } = req.body;
    await deliveryAssignmentService.rejectAssignment(assignmentId, Number(driver_id), reason);
    return sendSuccess(res, { rejected: true }, "Assignment rejected. Trip reassigned to next partner.");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

// Accept legacy delivery endpoint
router.post("/:id/accept", async (req: Request, res: Response) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id as any);
    if (!delivery) return sendError(res, "Delivery not found", 404);

    await delivery.update({ status: "ASSIGNED", assigned_at: new Date() });
    const order = await Order.findByPk(delivery.order_id);
    if (order) {
      const actor = getDriverActor(req, delivery.driver_id);
      await orderLifecycleService.transitionOrder(order.id, "READY_FOR_PICKUP", actor, {
        notes: "Delivery partner assigned and en route to kitchen.",
      });
    }

    return sendSuccess(res, delivery, "Delivery trip assigned & accepted");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Arrived at restaurant
router.post("/:id/arrived-restaurant", async (req: Request, res: Response) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id as any);
    if (!delivery) return sendError(res, "Delivery not found", 404);

    await delivery.update({ status: "ARRIVED_AT_RESTAURANT" });

    // Notify restaurant and customer
    realtimeService.emitToRestaurant(1, "restaurant:driver_arrived", {
      orderId: delivery.order_id,
      driverId: delivery.driver_id,
      message: "Delivery partner has arrived at your kitchen door.",
    });
    realtimeService.emitToOrder(delivery.order_id, "delivery:status_updated", {
      orderId: delivery.order_id,
      status: "Arrived at Restaurant",
    });

    return sendSuccess(res, delivery, "Rider arrived at restaurant kitchen");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Pickup from restaurant
router.post("/:id/pickup", async (req: Request, res: Response) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id as any);
    if (!delivery) return sendError(res, "Delivery not found", 404);

    const actor = getDriverActor(req, delivery.driver_id);
    const updatedOrder = await orderLifecycleService.transitionOrder(
      delivery.order_id,
      "PICKED_UP",
      actor,
      { notes: "Order safely collected from kitchen counter." }
    );

    return sendSuccess(res, { delivery, order: updatedOrder }, "Order picked up, en route to customer");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

// Arrived at customer doorstep
router.post("/:id/arrived-customer", async (req: Request, res: Response) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id as any);
    if (!delivery) return sendError(res, "Delivery not found", 404);

    await delivery.update({ status: "ARRIVED_AT_CUSTOMER" });

    realtimeService.emitToOrder(delivery.order_id, "delivery:status_updated", {
      orderId: delivery.order_id,
      status: "Arrived at Customer Doorstep",
      message: "Your delivery partner has arrived! Please share your 4-digit OTP.",
    });

    return sendSuccess(res, delivery, "Rider arrived at customer location");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Complete delivery with customer OTP validation
router.post("/:id/complete", async (req: Request, res: Response) => {
  try {
    const { otp } = req.body;
    const delivery = await Delivery.findByPk(req.params.id as any);
    if (!delivery) return sendError(res, "Delivery not found", 404);

    const actor = getDriverActor(req, delivery.driver_id);
    const updatedOrder = await orderLifecycleService.transitionOrder(
      delivery.order_id,
      "DELIVERED",
      actor,
      { deliveryOtp: otp, notes: "Delivered to customer with OTP verification." }
    );

    return sendSuccess(res, { delivery, order: updatedOrder }, "Delivery successfully completed");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

// Failed delivery escalation
router.post("/:id/fail", async (req: Request, res: Response) => {
  try {
    const { reason = "Customer unreachable / Door locked" } = req.body;
    const delivery = await Delivery.findByPk(req.params.id as any);
    if (!delivery) return sendError(res, "Delivery not found", 404);

    await delivery.update({
      status: "FAILED",
      failed_reason: reason,
    });

    realtimeService.emitToAdmin("admin:delivery_updated", {
      orderId: delivery.order_id,
      driverId: delivery.driver_id,
      status: "DELIVERY_FAILED",
      reason,
      message: `Rider reported failed delivery for Order #${delivery.order_id}: ${reason}`,
    });

    return sendSuccess(res, delivery, "Failed delivery reported and escalated to Super Admin");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Live driver GPS telemetry update
router.patch("/:id/location", async (req: Request, res: Response) => {
  try {
    const { lat, lng } = req.body;
    const delivery = await Delivery.findByPk(req.params.id as any);
    if (!delivery) return sendError(res, "Delivery not found", 404);

    await delivery.update({
      current_lat: lat,
      current_lng: lng,
    });

    // Broadcast live telemetry to customer order room and admin
    realtimeService.emitToOrder(delivery.order_id, "delivery:location_updated", {
      orderId: delivery.order_id,
      driverId: delivery.driver_id,
      lat,
      lng,
      timestamp: new Date().toISOString(),
    });

    realtimeService.emitToAdmin("admin:delivery_updated", {
      orderId: delivery.order_id,
      driverId: delivery.driver_id,
      lat,
      lng,
    });

    return sendSuccess(res, { lat, lng }, "GPS location updated and broadcasted");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
