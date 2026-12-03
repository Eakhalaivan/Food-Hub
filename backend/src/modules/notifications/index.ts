import { Router, Response } from "express";
import { Notification } from "../../database";
import { verifyToken, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

router.get("/", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const notifications = await Notification.findAll({
      where: { user_id: req.user!.id },
      order: [["id", "DESC"]],
      limit: 30,
    });
    return sendSuccess(res, notifications);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

router.patch("/read-all", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    await Notification.update(
      { is_read: true },
      { where: { user_id: req.user!.id, is_read: false } }
    );
    return sendSuccess(res, null, "All notifications marked as read");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

router.patch("/:id/read", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, user_id: req.user!.id },
    });
    if (!notification) return sendError(res, "Notification not found", 404);
    await notification.update({ is_read: true });
    return sendSuccess(res, notification, "Marked as read");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
