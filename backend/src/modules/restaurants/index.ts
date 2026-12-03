import { Router, Request, Response } from "express";
import { Op } from "sequelize";
import { Restaurant, Branch, Item } from "../../database";
import { verifyToken, restaurantOnly, adminOnly, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

// List restaurants
router.get("/", async (req: Request, res: Response) => {
  try {
    const { search, cuisine, featured } = req.query;
    const where: any = { is_active: true };

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { cuisine: { [Op.like]: `%${search}%` } },
      ];
    }
    if (cuisine) {
      where.cuisine = { [Op.like]: `%${cuisine}%` };
    }
    if (featured === "true") {
      where.is_featured = true;
    }

    const restaurants = await Restaurant.findAll({
      where,
      include: [{ model: Branch }],
      order: [["rating", "DESC"]],
    });

    return sendSuccess(res, restaurants);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Single restaurant by ID or slug
router.get("/:identifier", async (req: Request, res: Response) => {
  try {
    const { identifier } = req.params;
    const isNumeric = !isNaN(Number(identifier));

    const restaurant = await Restaurant.findOne({
      where: (isNumeric ? { id: Number(identifier) } : { slug: identifier }) as any,
      include: [
        { model: Branch },
        { model: Item },
      ],
    });

    if (!restaurant) return sendError(res, "Restaurant not found", 404);
    return sendSuccess(res, restaurant);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Create restaurant (Admin or Restaurant onboarding)
router.post("/", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, cuisine, description, min_order, banner_image, logo } = req.body;
    if (!name || !cuisine) {
      return sendError(res, "Name and cuisine are required", 400);
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
    const restaurant = await Restaurant.create({
      name,
      slug,
      cuisine,
      description,
      min_order: min_order || 99,
      banner_image,
      logo,
      owner_id: req.user!.id,
    });

    return sendSuccess(res, restaurant, "Restaurant created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Update restaurant
router.put("/:id", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const restaurant = await Restaurant.findByPk(id as any);
    if (!restaurant) return sendError(res, "Restaurant not found", 404);

    if (req.user!.role !== "admin" && restaurant.owner_id !== req.user!.id) {
      return sendError(res, "Unauthorized to manage this restaurant", 403);
    }

    await restaurant.update(req.body);
    return sendSuccess(res, restaurant, "Restaurant updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Delete restaurant (Admin only)
router.delete("/:id", verifyToken, adminOnly, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const restaurant = await Restaurant.findByPk(_req.params.id as any);
    if (!restaurant) return sendError(res, "Restaurant not found", 404);
    await restaurant.destroy();
    return sendSuccess(res, null, "Restaurant deleted");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
