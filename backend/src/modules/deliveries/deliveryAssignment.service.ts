import { Order, Delivery, DeliveryAssignment, User, Restaurant, OrderStatusHistory, AuditLog, Notification, sequelize } from "../../database";
import { realtimeService } from "../../sockets";

// Haversine formula to compute distance in km
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export class DeliveryAssignmentService {
  private static instance: DeliveryAssignmentService;
  private assignmentTimeouts: Map<number, NodeJS.Timeout> = new Map();

  public static getInstance(): DeliveryAssignmentService {
    if (!DeliveryAssignmentService.instance) {
      DeliveryAssignmentService.instance = new DeliveryAssignmentService();
    }
    return DeliveryAssignmentService.instance;
  }

  /**
   * Automatically dispatch an order to the best eligible delivery partner
   */
  public async dispatchOrder(orderId: number): Promise<boolean> {
    const order = await Order.findByPk(orderId, {
      include: [
        { model: Restaurant },
        { model: Delivery, as: "delivery" },
      ],
    });

    if (!order) {
      console.warn(`[Dispatch] Order ${orderId} not found`);
      return false;
    }

    // Default restaurant coordinates (Indiranagar Flagship: 12.9784, 77.6408)
    const restaurantLat = 12.9784;
    const restaurantLng = 77.6408;

    // Find previously rejected driver IDs for this order to avoid re-offering immediately
    const previousAssignments = await DeliveryAssignment.findAll({
      where: { order_id: orderId },
    });
    const excludedDriverIds = previousAssignments
      .filter((a) => a.status === "REJECTED" || a.status === "EXPIRED")
      .map((a) => a.driver_id);

    // Query online and available drivers
    const drivers = await User.findAll({
      where: {
        role: "delivery",
        is_online: true,
      },
    });

    // Score and rank drivers
    const candidates = drivers
      .filter((d) => !excludedDriverIds.includes(d.id))
      .map((driver) => {
        const dLat = Number(driver.current_lat || 12.9716);
        const dLng = Number(driver.current_lng || 77.5946);
        const distance = calculateDistanceKm(restaurantLat, restaurantLng, dLat, dLng);
        const workload = Number(driver.active_orders_count || 0);

        // Score: lower is better (distance * 1.5 + workload * 10)
        const score = distance * 1.5 + workload * 10;
        return { driver, distance, workload, score };
      })
      .sort((a, b) => a.score - b.score);

    if (candidates.length === 0) {
      console.log(`[Dispatch] No eligible delivery partners available for Order #${orderId}`);
      if (order.delivery) {
        await order.delivery.update({ status: "AVAILABLE" });
      }
      realtimeService.emitToAdmin("admin:delivery_updated", {
        orderId,
        status: "NO_DRIVERS_AVAILABLE",
        message: `High demand alert: No online riders in zone for Order #${orderId}`,
      });
      return false;
    }

    const selected = candidates[0];
    const driver = selected.driver;

    console.log(`[Dispatch] Selected Driver ${driver.name} (ID: ${driver.id}, Dist: ${selected.distance}km, Score: ${selected.score.toFixed(1)}) for Order #${orderId}`);

    // Create assignment record
    const assignment = await DeliveryAssignment.create({
      order_id: orderId,
      driver_id: driver.id,
      status: "OFFERED",
      offered_at: new Date(),
    });

    // Update delivery record distance
    if (order.delivery) {
      await order.delivery.update({
        driver_id: driver.id,
        distance_km: selected.distance,
        status: "ASSIGNED",
      });
    }

    // Build assignment notification payload
    const offerPayload = {
      assignmentId: assignment.id,
      orderId: order.id,
      orderNumber: order.order_number || `FH-${order.id}`,
      restaurantName: (order as any).Restaurant?.name || "FoodHub Restaurant",
      restaurantAddress: "100 Central Boulevard, Indiranagar",
      customerName: `${order.first_name} ${order.last_name}`,
      customerAddress: `${order.address}, ${order.city}`,
      customerPhone: order.phone,
      totalAmount: order.total_amount,
      payoutFee: order.delivery?.driver_fee || 60.0,
      distanceKm: selected.distance,
      expiresInSeconds: 45,
    };

    // Emit real-time offer to driver's private socket room
    realtimeService.emitToDelivery(driver.id, "delivery:new_assignment", offerPayload);
    realtimeService.emitToAdmin("admin:delivery_updated", {
      orderId,
      driverId: driver.id,
      driverName: driver.name,
      status: "OFFERED",
    });

    // Set 45-second timeout for auto-expiry
    if (this.assignmentTimeouts.has(orderId)) {
      clearTimeout(this.assignmentTimeouts.get(orderId)!);
    }

    const timer = setTimeout(async () => {
      await this.handleAssignmentTimeout(assignment.id, orderId);
    }, 45000);

    this.assignmentTimeouts.set(orderId, timer);
    return true;
  }

  /**
   * Driver accepts incoming assignment
   */
  public async acceptAssignment(assignmentId: number, driverId: number): Promise<any> {
    const assignment = await DeliveryAssignment.findByPk(assignmentId);
    if (!assignment) throw new Error("Assignment offer not found");

    if (assignment.driver_id !== driverId) {
      throw new Error("Unauthorized: Assignment was not offered to this delivery partner");
    }

    if (assignment.status !== "OFFERED") {
      throw new Error(`Assignment offer is no longer valid (current state: ${assignment.status})`);
    }

    const orderId = assignment.order_id;
    if (this.assignmentTimeouts.has(orderId)) {
      clearTimeout(this.assignmentTimeouts.get(orderId)!);
      this.assignmentTimeouts.delete(orderId);
    }

    // Transaction to bind driver to order
    return await sequelize.transaction(async (t) => {
      await assignment.update({
        status: "ACCEPTED",
        responded_at: new Date(),
      }, { transaction: t });

      const order = await Order.findByPk(orderId, { transaction: t });
      if (!order) throw new Error("Order not found");

      await order.update({
        driver_id: driverId,
      }, { transaction: t });

      const delivery = await Delivery.findOne({ where: { order_id: orderId }, transaction: t });
      if (delivery) {
        await delivery.update({
          driver_id: driverId,
          status: "ASSIGNED",
          assigned_at: new Date(),
        }, { transaction: t });
      }

      // Increment driver workload
      const driver = await User.findByPk(driverId, { transaction: t });
      if (driver) {
        await driver.increment("active_orders_count", { by: 1, transaction: t });
      }

      // Record status history
      await OrderStatusHistory.create({
        order_id: orderId,
        status: "DRIVER_ASSIGNED",
        notes: `Delivery partner ${driver?.name || driverId} accepted delivery trip.`,
        changed_by_user_id: driverId,
        changed_by_role: "delivery",
      }, { transaction: t });

      // Create persistent notification for customer
      if (order.customer_id) {
        await Notification.create({
          user_id: order.customer_id,
          title: "Delivery Partner Assigned! 🛵",
          message: `${driver?.name || "Your rider"} has accepted your delivery order and is en route to the kitchen.`,
          type: "DELIVERY_ASSIGNED",
        }, { transaction: t });
      }

      // Realtime alerts
      const driverInfo = {
        id: driver?.id,
        name: driver?.name,
        phone: driver?.phone,
        rating: 4.8,
        vehicle: "Honda Activa 6G (KA-04-EA-4821)",
      };

      realtimeService.emitToOrder(orderId, "delivery:assigned", {
        orderId,
        driver: driverInfo,
        status: "Driver Assigned",
      });

      realtimeService.emitToRestaurant(order.restaurant_id || 1, "restaurant:driver_assigned", {
        orderId,
        driver: driverInfo,
      });

      realtimeService.emitToAdmin("admin:delivery_updated", {
        orderId,
        driverId,
        driverName: driver?.name,
        status: "ACCEPTED",
      });

      return { success: true, orderId, driver: driverInfo };
    });
  }

  /**
   * Driver rejects assignment with reason -> auto reassign to next partner
   */
  public async rejectAssignment(assignmentId: number, driverId: number, reason: string): Promise<boolean> {
    const assignment = await DeliveryAssignment.findByPk(assignmentId);
    if (!assignment) throw new Error("Assignment offer not found");

    if (assignment.driver_id !== driverId) {
      throw new Error("Unauthorized to reject this assignment");
    }

    const orderId = assignment.order_id;
    if (this.assignmentTimeouts.has(orderId)) {
      clearTimeout(this.assignmentTimeouts.get(orderId)!);
      this.assignmentTimeouts.delete(orderId);
    }

    await assignment.update({
      status: "REJECTED",
      rejection_reason: reason || "Partner declined trip request",
      responded_at: new Date(),
    });

    console.log(`[Dispatch] Driver #${driverId} rejected Order #${orderId}. Reason: ${reason}. Re-dispatching...`);

    // Re-dispatch to next best candidate
    await this.dispatchOrder(orderId);
    return true;
  }

  /**
   * Auto-timeout handler when rider does not respond within 45s
   */
  private async handleAssignmentTimeout(assignmentId: number, orderId: number): Promise<void> {
    try {
      const assignment = await DeliveryAssignment.findByPk(assignmentId);
      if (assignment && assignment.status === "OFFERED") {
        await assignment.update({
          status: "EXPIRED",
          responded_at: new Date(),
          rejection_reason: "Timed out: No response within 45s",
        });

        console.log(`[Dispatch] Assignment #${assignmentId} for Order #${orderId} expired. Re-dispatching to next candidate...`);
        await this.dispatchOrder(orderId);
      }
    } catch (e) {
      console.error("[Dispatch] Error during assignment timeout handling:", e);
    }
  }
}

export const deliveryAssignmentService = DeliveryAssignmentService.getInstance();
