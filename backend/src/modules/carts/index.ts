import { Router, Request, Response } from "express";
import { Item, Promotion } from "../../database";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

router.post("/validate", async (req: Request, res: Response) => {
  try {
    const { items, promoCode } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return sendError(res, "Cart cannot be empty", 400);
    }

    let subtotal = 0;
    const validatedItems = [];

    for (const cartItem of items) {
      const dbItem = await Item.findByPk(cartItem.id);
      if (!dbItem || !dbItem.availability || dbItem.stock_quantity < 1) {
        continue;
      }
      const qty = Math.min(cartItem.quantity || 1, dbItem.stock_quantity);
      const price = Number(dbItem.price);
      const total = price * qty;
      subtotal += total;

      validatedItems.push({
        id: dbItem.id,
        name: dbItem.name,
        price,
        quantity: qty,
        image: dbItem.image,
        total,
      });
    }

    const deliveryFee = subtotal > 500 ? 0 : 40;
    const tax = Math.round(subtotal * 0.05 * 100) / 100; // 5% GST
    let discount = 0;
    let promoDetails = null;

    if (promoCode) {
      const promo = await Promotion.findOne({
        where: { code: promoCode.trim().toUpperCase(), is_active: true },
      });
      if (promo && subtotal >= Number(promo.min_order_val)) {
        if (promo.discount_type === "PERCENT") {
          discount = Math.min(
            (subtotal * Number(promo.discount_val)) / 100,
            Number(promo.max_discount)
          );
        } else {
          discount = Math.min(Number(promo.discount_val), subtotal);
        }
        promoDetails = {
          code: promo.code,
          discount,
          description: promo.description,
        };
      }
    }

    const grandTotal = Math.max(0, subtotal + deliveryFee + tax - discount);

    return sendSuccess(res, {
      items: validatedItems,
      subtotal,
      deliveryFee,
      tax,
      discount,
      grandTotal,
      promoDetails,
    });
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
