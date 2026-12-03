import { Router, Request, Response } from "express";
import { Promotion } from "../../database";
import { verifyToken, adminOnly, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

// List promotions
router.get("/", async (_req: Request, res: Response) => {
  try {
    const promos = await Promotion.findAll({
      where: { is_active: true },
      order: [["id", "DESC"]],
    });
    return sendSuccess(res, promos);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Create promo (Admin)
router.post("/", verifyToken, adminOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { code, description, discount_type, discount_val, min_order_val, max_discount } = req.body;
    if (!code || !discount_val) {
      return sendError(res, "Code and discount value are required", 400);
    }

    const promo = await Promotion.create({
      code: code.trim().toUpperCase(),
      description,
      discount_type: discount_type || "PERCENT",
      discount_val: Number(discount_val),
      min_order_val: Number(min_order_val || 0),
      max_discount: Number(max_discount || 100),
      is_active: true,
    });

    return sendSuccess(res, promo, "Promotion created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Apply promo code
router.post("/apply", async (req: Request, res: Response) => {
  try {
    const { code, orderAmount } = req.body;
    if (!code) return sendError(res, "Coupon code is required", 400);

    const promo = await Promotion.findOne({
      where: { code: code.trim().toUpperCase(), is_active: true },
    });

    if (!promo) {
      return sendError(res, "Invalid or expired coupon code", 404);
    }

    const amount = Number(orderAmount || 0);
    if (amount < Number(promo.min_order_val)) {
      return sendError(
        res,
        `Minimum order amount of ₹${promo.min_order_val} required for this coupon`,
        400
      );
    }

    let discount = 0;
    if (promo.discount_type === "PERCENT") {
      discount = Math.min((amount * Number(promo.discount_val)) / 100, Number(promo.max_discount));
    } else {
      discount = Math.min(Number(promo.discount_val), amount);
    }

    return sendSuccess(res, {
      code: promo.code,
      discount,
      description: promo.description,
    }, "Coupon applied successfully");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
