import { Router, Request, Response } from "express";
import { Order, Delivery, Restaurant, User } from "../../database";
import { verifyToken, adminOnly, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

// Platform Overview (Admin)
router.get("/overview", async (_req: Request, res: Response) => {
  try {
    const orders = await Order.findAll();
    const gmv = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const platformCommission = gmv * 0.15; // 15% platform take rate
    const totalOrders = orders.length;
    const completedOrders = orders.filter((o) => o.status === "Delivered").length;

    const restaurantsCount = await Restaurant.count();
    const driversCount = await User.count({ where: { role: "delivery" } });
    const customersCount = await User.count({ where: { role: "customer" } });

    return sendSuccess(res, {
      gmv: Math.round(gmv * 100) / 100,
      platformCommission: Math.round(platformCommission * 100) / 100,
      totalOrders,
      completedOrders,
      restaurantsCount,
      driversCount,
      customersCount,
      currency: "INR",
    });
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Restaurant Finance Report
router.get("/restaurant/:restaurantId", async (req: Request, res: Response) => {
  try {
    const { restaurantId } = req.params;
    const orders = await Order.findAll({ where: { restaurant_id: restaurantId } });
    const grossSales = orders.reduce((sum, o) => sum + Number(o.subtotal || 0), 0);
    const commission = grossSales * 0.15;
    const netPayout = grossSales - commission;

    return sendSuccess(res, {
      restaurantId,
      totalOrders: orders.length,
      grossSales: Math.round(grossSales * 100) / 100,
      commissionDeducted: Math.round(commission * 100) / 100,
      netPayout: Math.round(netPayout * 100) / 100,
    });
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Driver Finance Report
router.get("/driver/:driverId", async (req: Request, res: Response) => {
  try {
    const { driverId } = req.params;
    const deliveries = await Delivery.findAll({ where: { driver_id: driverId } });
    const totalDeliveries = deliveries.length;
    const totalEarnings = deliveries.reduce((sum, d) => sum + Number(d.driver_fee || 50), 0);

    return sendSuccess(res, {
      driverId,
      totalDeliveries,
      totalEarnings: Math.round(totalEarnings * 100) / 100,
      incentives: 150,
      netPayout: Math.round((totalEarnings + 150) * 100) / 100,
    });
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
