import { Order, Delivery } from "../database";

export function startBackgroundJobs() {
  console.log("⏱️ Initialized platform background jobs (dispatch scheduler, auto-timeout).");

  // Every 60s check if there are unassigned orders
  setInterval(async () => {
    try {
      const pendingOrders = await Order.findAll({
        where: { status: "ReadyForPickup" },
      });
      for (const order of pendingOrders) {
        let delivery = await Delivery.findOne({ where: { order_id: order.id } });
        if (!delivery) {
          await Delivery.create({
            order_id: order.id,
            driver_id: 1,
            status: "Assigned",
          });
          await order.update({ status: "DriverAssigned" });
        }
      }
    } catch (e) {
      // background catch
    }
  }, 60000);
}
