import { Router, Request, Response } from "express";
import { Review, User, Restaurant } from "../../database";
import { verifyToken, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

// List all recent reviews
router.get("/", async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const reviews = await Review.findAll({
      include: [
        { model: User, attributes: ["id", "name", "avatar"] },
        { model: Restaurant, attributes: ["id", "name"] },
      ],
      order: [["id", "DESC"]],
      limit,
    });
    return sendSuccess(res, reviews);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// List reviews for restaurant
router.get("/restaurant/:restaurantId", async (req: Request, res: Response) => {
  try {
    const reviews = await Review.findAll({
      where: { restaurant_id: req.params.restaurantId },
      include: [{ model: User, attributes: ["id", "name", "avatar"] }],
      order: [["id", "DESC"]],
    });
    return sendSuccess(res, reviews);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Submit review
router.post("/", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { restaurant_id, rating, comment, order_id } = req.body;
    if (!restaurant_id || !rating) {
      return sendError(res, "Restaurant and rating are required", 400);
    }

    const review = await Review.create({
      restaurant_id,
      user_id: req.user!.id,
      order_id,
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment,
    });

    // Recompute restaurant average rating
    const allReviews = await Review.findAll({ where: { restaurant_id } });
    const avg = allReviews.reduce((sum, r) => sum + Number(r.rating), 0) / allReviews.length;
    const restaurant = await Restaurant.findByPk(restaurant_id);
    if (restaurant) {
      await restaurant.update({
        rating: Math.round(avg * 10) / 10,
        review_count: allReviews.length,
      });
    }

    return sendSuccess(res, review, "Review submitted", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
