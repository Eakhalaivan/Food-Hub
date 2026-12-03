import { Order, OrderItem, Delivery, Payment, OrderStatusHistory, AuditLog, Notification, User, Restaurant, Item, sequelize } from "../../database";
import { realtimeService } from "../../sockets";
import { deliveryAssignmentService } from "../deliveries/deliveryAssignment.service";

export interface UserContext {
  id: number;
  role: "customer" | "restaurant" | "delivery" | "admin" | "system";
  restaurant_id?: number;
}

export class OrderLifecycleService {
  private static instance: OrderLifecycleService;

  public static getInstance(): OrderLifecycleService {
    if (!OrderLifecycleService.instance) {
      OrderLifecycleService.instance = new OrderLifecycleService();
    }
    return OrderLifecycleService.instance;
  }

  private VALID_TRANSITIONS: Record<string, string[]> = {
    NEW_ORDER: ["ACCEPTED", "REJECTED", "CANCELLED"],
    NEW: ["ACCEPTED", "REJECTED", "CANCELLED"],
    ACCEPTED: ["PREPARING", "CANCELLED"],
    PREPARING: ["READY_FOR_PICKUP", "CANCELLED"],
    READY_FOR_PICKUP: ["PICKED_UP", "CANCELLED"],
    PICKED_UP: ["DELIVERED", "FAILED"],
    DELIVERED: [],
    REJECTED: [],
    CANCELLED: [],
    FAILED: [],
  };

  /**
   * Helper to normalize order status
   */
  public normalizeStatus(status: string): string {
    const s = (status || "").toUpperCase().trim();
    if (s === "NEW" || s === "PENDING") return "NEW_ORDER";
    if (s === "DRIVERASSIGNED" || s === "ASSIGNED") return "READY_FOR_PICKUP";
    if (s === "OUT_FOR_DELIVERY" || s === "OUTFORDELIVERY") return "PICKED_UP";
    return s;
  }

  /**
   * Transition order to a new state with strict business validation,
   * database transaction, history logging, and real-time socket events.
   */
  public async transitionOrder(
    orderId: number,
    targetStatus: string,
    actor: UserContext,
    options: {
      notes?: string;
      estimatedPrepTime?: number;
      rejectionReason?: string;
      cancellationReason?: string;
      deliveryOtp?: string;
      failedReason?: string;
    } = {}
  ): Promise<Order> {
    const normTarget = this.normalizeStatus(targetStatus);

    return await sequelize.transaction(async (t) => {
      const order = await Order.findByPk(orderId, {
        include: [
          { model: OrderItem, as: "orderItems" },
          { model: Delivery, as: "delivery" },
          { model: Payment, as: "payments" },
        ],
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!order) {
        throw new Error(`Order #${orderId} does not exist`);
      }

      const currentStatus = this.normalizeStatus(order.status);

      // Check if already in target state (idempotency)
      if (currentStatus === normTarget) {
        return order;
      }

      // 1. Verify valid state machine transition
      const allowedNext = this.VALID_TRANSITIONS[currentStatus] || [];
      if (!allowedNext.includes(normTarget) && actor.role !== "admin") {
        throw new Error(
          `Invalid state transition: Cannot move order from ${currentStatus} to ${normTarget}. Allowed next states: [${allowedNext.join(", ")}]`
        );
      }

      // 2. Role-based authorization & ownership checks
      if (actor.role === "restaurant") {
        if (order.restaurant_id && actor.restaurant_id && order.restaurant_id !== actor.restaurant_id) {
          throw new Error("Forbidden: You cannot modify orders belonging to another restaurant");
        }
        if (!["ACCEPTED", "REJECTED", "PREPARING", "READY_FOR_PICKUP"].includes(normTarget)) {
          throw new Error(`Restaurants cannot transition order to ${normTarget}`);
        }
      } else if (actor.role === "delivery") {
        if (order.driver_id && order.driver_id !== actor.id) {
          throw new Error("Forbidden: You are not the assigned delivery partner for this order");
        }
        if (!["PICKED_UP", "DELIVERED", "FAILED"].includes(normTarget)) {
          throw new Error(`Delivery partners cannot transition order to ${normTarget}`);
        }
      } else if (actor.role === "customer") {
        if (order.customer_id && order.customer_id !== actor.id) {
          throw new Error("Forbidden: You can only manage your own orders");
        }
        if (normTarget !== "CANCELLED") {
          throw new Error("Customers can only cancel pending orders");
        }
        if (["PREPARING", "READY_FOR_PICKUP", "PICKED_UP", "DELIVERED"].includes(currentStatus)) {
          throw new Error("Cannot cancel order after food preparation has begun");
        }
      }

      // 3. State-specific domain logic & validations
      const updateData: any = { status: normTarget };

      if (normTarget === "ACCEPTED") {
        updateData.accepted_at = new Date();
        if (options.estimatedPrepTime) {
          updateData.estimated_prep_time = options.estimatedPrepTime;
          updateData.estimated_delivery = `${options.estimatedPrepTime + 15} mins`;
        }
      } else if (normTarget === "PREPARING") {
        if (options.estimatedPrepTime) {
          updateData.estimated_prep_time = options.estimatedPrepTime;
          updateData.estimated_delivery = `${options.estimatedPrepTime + 10} mins`;
        }
      } else if (normTarget === "READY_FOR_PICKUP") {
        updateData.ready_at = new Date();
      } else if (normTarget === "PICKED_UP") {
        updateData.picked_at = new Date();
        if (order.delivery) {
          await order.delivery.update(
            { status: "PICKED_UP", pickup_time: new Date() },
            { transaction: t }
          );
        }
      } else if (normTarget === "DELIVERED") {
        // Validate OTP if provided
        if (order.delivery_otp && options.deliveryOtp) {
          if (options.deliveryOtp.trim() !== order.delivery_otp.trim()) {
            throw new Error(`Invalid Delivery OTP "${options.deliveryOtp}". Please verify code with customer.`);
          }
        }
        updateData.delivered_at = new Date();
        if (order.payment_method === "COD") {
          updateData.payment_status = "Paid";
        }
        if (order.delivery) {
          await order.delivery.update(
            { status: "DELIVERED", dropoff_time: new Date() },
            { transaction: t }
          );
        }
        // Decrement driver workload
        if (order.driver_id) {
          const driver = await User.findByPk(order.driver_id, { transaction: t });
          if (driver && (driver.active_orders_count || 0) > 0) {
            await driver.decrement("active_orders_count", { by: 1, transaction: t });
          }
        }
      } else if (normTarget === "REJECTED") {
        if (!options.rejectionReason?.trim()) {
          throw new Error("A valid rejection reason is required to reject an order");
        }
        updateData.rejection_reason = options.rejectionReason.trim();
        // Refund if already paid
        if (order.payment_status === "Paid" || order.payment_status === "Completed") {
          updateData.payment_status = "Refunded";
          await Payment.create(
            {
              order_id: order.id,
              transaction_id: `REF_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
              amount: order.total_amount,
              method: order.payment_method,
              status: "REFUNDED",
              gateway_response: { reason: options.rejectionReason, autoRefund: true },
            },
            { transaction: t }
          );
        }
      } else if (normTarget === "CANCELLED") {
        updateData.cancelled_at = new Date();
        updateData.cancellation_reason = options.cancellationReason || "Cancelled by user";
        if (order.delivery) {
          await order.delivery.update({ status: "CANCELLED" }, { transaction: t });
        }
      }

      await order.update(updateData, { transaction: t });

      // 4. Create OrderStatusHistory record
      await OrderStatusHistory.create(
        {
          order_id: order.id,
          status: normTarget,
          notes: options.notes || options.rejectionReason || options.cancellationReason || `Status shifted to ${normTarget}`,
          changed_by_user_id: actor.id,
          changed_by_role: actor.role,
        },
        { transaction: t }
      );

      // 5. Create AuditLog entry
      await AuditLog.create(
        {
          action: `ORDER_${normTarget}`,
          actor_id: actor.id,
          actor_role: actor.role,
          target_type: "Order",
          target_id: order.id,
          details: {
            from: currentStatus,
            to: normTarget,
            options,
          },
        },
        { transaction: t }
      );

      // 6. Create in-app Notifications
      if (order.customer_id) {
        let notifTitle = `Order #${order.id} Update`;
        let notifMsg = `Your order is now ${normTarget}.`;
        if (normTarget === "ACCEPTED") {
          notifTitle = "Order Confirmed! 👨‍🍳";
          notifMsg = "The kitchen accepted your order and is getting fresh ingredients ready.";
        } else if (normTarget === "PREPARING") {
          notifTitle = "Cooking in Progress! 🔥";
          notifMsg = `Chef is preparing your delicious meal (Est: ${order.estimated_prep_time || 25} mins).`;
        } else if (normTarget === "READY_FOR_PICKUP") {
          notifTitle = "Packed and Ready! 📦";
          notifMsg = "Your meal is fresh, sealed, and waiting for the delivery partner.";
        } else if (normTarget === "PICKED_UP") {
          notifTitle = "On the Way! 🛵";
          notifMsg = "Rider picked up your hot food and is heading to your doorstep.";
        } else if (normTarget === "DELIVERED") {
          notifTitle = "Order Delivered! 🎉";
          notifMsg = "Enjoy your meal! Please rate your food and delivery experience.";
        } else if (normTarget === "REJECTED") {
          notifTitle = "Order Cannot be Fulfilled ⚠️";
          notifMsg = `The restaurant could not accept your order: "${options.rejectionReason}". A refund has been issued.`;
        }

        await Notification.create(
          {
            user_id: order.customer_id,
            title: notifTitle,
            message: notifMsg,
            type: "ORDER_STATUS",
          },
          { transaction: t }
        );
      }

      return order;
    }).then(async (updatedOrder) => {
      // Post-transaction real-time broadcasts
      const orderPayload = {
        id: updatedOrder.id,
        order_number: updatedOrder.order_number,
        status: normTarget,
        estimated_delivery: updatedOrder.estimated_delivery,
        estimated_prep_time: updatedOrder.estimated_prep_time,
        rejection_reason: updatedOrder.rejection_reason,
        delivery_otp: updatedOrder.delivery_otp,
        timestamp: new Date().toISOString(),
      };

      // Realtime Customer
      realtimeService.emitToOrder(updatedOrder.id, "order:status_updated", orderPayload);

      // Realtime Restaurant
      realtimeService.emitToRestaurant(updatedOrder.restaurant_id || 1, "restaurant:order_updated", orderPayload);

      // Realtime Admin
      realtimeService.emitToAdmin("admin:order_updated", orderPayload);

      // If READY_FOR_PICKUP, trigger delivery assignment!
      if (normTarget === "READY_FOR_PICKUP") {
        realtimeService.emitToRestaurant(updatedOrder.restaurant_id || 1, "restaurant:order_ready", {
          orderId: updatedOrder.id,
          message: "Order ready for driver pickup",
        });
        // Run delivery partner assignment asynchronously
        setTimeout(() => {
          deliveryAssignmentService.dispatchOrder(updatedOrder.id).catch((err) => {
            console.error(`[Dispatch Error] Order #${updatedOrder.id}:`, err);
          });
        }, 100);
      }

      return updatedOrder;
    });
  }
}

export const orderLifecycleService = OrderLifecycleService.getInstance();
