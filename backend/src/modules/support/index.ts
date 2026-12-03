import { Router, Request, Response } from "express";
import { SupportTicket, User } from "../../database";
import { verifyToken, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

// List tickets
router.get("/", async (req: any, res: Response) => {
  try {
    const where: any = {};
    if (req.user && req.user.role !== "admin") {
      where.user_id = req.user.id;
    }

    const tickets = await SupportTicket.findAll({
      where,
      order: [["id", "DESC"]],
    });

    return sendSuccess(res, tickets);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Create ticket
router.post("/", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { subject, message, order_id, priority } = req.body;
    if (!subject || !message) {
      return sendError(res, "Subject and message are required", 400);
    }

    const ticket = await SupportTicket.create({
      user_id: req.user!.id,
      order_id: order_id || null,
      subject,
      message,
      priority: priority || "MEDIUM",
      status: "OPEN",
    });

    return sendSuccess(res, ticket, "Support ticket created", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Resolve ticket
router.put("/:id/resolve", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const ticket = await SupportTicket.findByPk(req.params.id as any);
    if (!ticket) return sendError(res, "Ticket not found", 404);

    await ticket.update({ status: "RESOLVED" });
    return sendSuccess(res, ticket, "Ticket resolved");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Live order communication messages store
const orderChatMessages: Record<string, any[]> = {};

router.get("/chat/:orderId", async (req: Request, res: Response) => {
  const { orderId } = req.params;
  const key = String(orderId);
  const messages = orderChatMessages[key] || [
    { sender: "driver", senderName: "Alex Thunder (Rider)", text: "Hello! I am on my way to pick up your order from the restaurant.", time: "Just now" },
    { sender: "restaurant", senderName: "FoodHub Grand Central", text: "Your meal is fresh and packed with tamper-proof safety tape.", time: "2 mins ago" },
  ];
  return sendSuccess(res, messages);
});

router.post("/chat/:orderId", async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const { sender, senderName, text } = req.body;
    if (!text) return sendError(res, "Message text required", 400);

    const key = String(orderId);
    if (!orderChatMessages[key]) {
      orderChatMessages[key] = [
        { sender: "driver", senderName: "Alex Thunder (Rider)", text: "Hello! I am on my way to pick up your order from the restaurant.", time: "Just now" },
        { sender: "restaurant", senderName: "FoodHub Grand Central", text: "Your meal is fresh and packed with tamper-proof safety tape.", time: "2 mins ago" },
      ];
    }

    const msg = {
      sender: sender || "customer",
      senderName: senderName || "You",
      text,
      time: "Just now",
    };
    orderChatMessages[key].push(msg);
    return sendSuccess(res, msg, "Message sent");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
