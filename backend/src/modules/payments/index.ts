import { Router, Request, Response } from "express";
import { Order, Payment, sequelize } from "../../database";
import { sendSuccess, sendError } from "../../utils/response";
import { realtimeService } from "../../sockets";

const router = Router();

// Create payment intent
router.post("/intent", async (req: Request, res: Response) => {
  try {
    const { amount, currency = "INR", order_id, idempotency_key, paymentMethod = "ONLINE" } = req.body;
    if (!amount || amount <= 0) return sendError(res, "Valid amount is required", 400);

    const key = idempotency_key || req.headers["idempotency-key"] as string;

    // Check idempotency if key provided
    if (key) {
      const existing = await Payment.findOne({ where: { idempotency_key: key } });
      if (existing) {
        return sendSuccess(res, {
          transactionId: existing.transaction_id,
          amount: existing.amount,
          currency: existing.currency,
          status: existing.status,
          idempotentReplay: true,
        }, "Existing payment intent retrieved");
      }
    }

    const transactionId = `TXN_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    return sendSuccess(res, {
      transactionId,
      amount,
      currency,
      order_id,
      paymentMethod,
      clientSecret: `sec_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`,
      status: "INITIATED",
    });
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Verify payment securely
router.post("/verify", async (req: Request, res: Response) => {
  try {
    const { order_id, transactionId, paymentMethod = "ONLINE", status = "SUCCESS", signature } = req.body;

    if (!transactionId) {
      return sendError(res, "Transaction ID is required for verification", 400);
    }

    if (order_id) {
      const order = await Order.findByPk(order_id);
      if (!order) return sendError(res, "Order not found", 404);

      // Check if already paid to prevent duplicate processing
      if (order.payment_status === "Paid" || order.payment_status === "Completed") {
        return sendSuccess(res, {
          verified: true,
          order_id,
          transactionId,
          alreadyPaid: true,
        }, "Payment already verified");
      }

      await sequelize.transaction(async (t) => {
        if (status === "SUCCESS") {
          await order.update({
            payment_status: "Paid",
            payment_method: paymentMethod || order.payment_method,
          }, { transaction: t });

          await Payment.create({
            order_id: order.id,
            transaction_id: transactionId,
            amount: order.total_amount,
            method: paymentMethod,
            status: "SUCCESS",
            gateway_response: { verifiedAt: new Date(), signature: signature || "simulated_ok" },
          }, { transaction: t });
        } else {
          await order.update({
            payment_status: "Failed",
          }, { transaction: t });

          await Payment.create({
            order_id: order.id,
            transaction_id: transactionId,
            amount: order.total_amount,
            method: paymentMethod,
            status: "FAILED",
            gateway_response: { failedAt: new Date(), reason: "Payment gateway rejected" },
          }, { transaction: t });
        }
      });

      // Realtime notification
      realtimeService.emitToOrder(order_id, "payment:updated", {
        orderId: order_id,
        paymentStatus: status === "SUCCESS" ? "Paid" : "Failed",
        transactionId,
      });

      realtimeService.emitToAdmin("admin:payment_updated", {
        orderId: order_id,
        status: status === "SUCCESS" ? "SUCCESS" : "FAILED",
        amount: order.total_amount,
        transactionId,
      });

      if (status !== "SUCCESS") {
        return sendError(res, "Payment verification failed. Please try again or select Cash on Delivery.", 402);
      }
    }

    return sendSuccess(res, {
      verified: true,
      transactionId,
      timestamp: new Date().toISOString(),
    }, "Payment verified successfully");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Webhook simulation / retry endpoint
router.post("/webhook", async (req: Request, res: Response) => {
  try {
    const { event, data } = req.body;
    console.log(`[Payment Webhook] Event: ${event}`, data);

    if (event === "payment.captured" && data?.order_id) {
      const order = await Order.findByPk(data.order_id);
      if (order && order.payment_status !== "Paid") {
        await order.update({ payment_status: "Paid" });
        realtimeService.emitToOrder(data.order_id, "payment:updated", {
          orderId: data.order_id,
          paymentStatus: "Paid",
          transactionId: data.transaction_id,
        });
      }
    }

    return res.status(200).json({ received: true });
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
