import { Router, Request, Response } from "express";
import { Branch } from "../../database";
import { verifyToken, restaurantOnly, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

// List branches (can filter by restaurant_id)
router.get("/", async (req: Request, res: Response) => {
  try {
    const { restaurant_id } = req.query;
    const where: any = {};
    if (restaurant_id) where.restaurant_id = restaurant_id;

    const branches = await Branch.findAll({ where });
    return sendSuccess(res, branches);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Create branch
router.post("/", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { restaurant_id, name, address, city, state, pincode, phone } = req.body;
    if (!restaurant_id || !name || !address || !city) {
      return sendError(res, "Missing required branch details", 400);
    }

    const branch = await Branch.create({
      restaurant_id,
      name,
      address,
      city,
      state: state || "Karnataka",
      pincode: pincode || "560001",
      phone,
      is_open: true,
    });

    return sendSuccess(res, branch, "Branch created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Update branch
router.put("/:id", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const branch = await Branch.findByPk(req.params.id as any);
    if (!branch) return sendError(res, "Branch not found", 404);

    await branch.update(req.body);
    return sendSuccess(res, branch, "Branch updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Toggle branch open/closed
router.patch("/:id/toggle-status", verifyToken, restaurantOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const branch = await Branch.findByPk(req.params.id as any);
    if (!branch) return sendError(res, "Branch not found", 404);

    await branch.update({ is_open: !branch.is_open });
    return sendSuccess(res, { is_open: branch.is_open }, `Branch is now ${branch.is_open ? "Open" : "Closed"}`);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
