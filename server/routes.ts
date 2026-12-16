import type { Express } from "express";
import { createServer, type Server } from "http";
import Razorpay from "razorpay";

export async function registerRoutes(app: Express): Promise<Server> {
  // Razorpay Order Creation (Required for Donations)
  app.post("/api/create-order", async (req, res) => {
    try {
      const { amount, currency = "INR" } = req.body;

      if (!amount || amount < 1) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      const keyId = process.env.RAZORPAY_KEY_ID || "";
      const keySecret = process.env.RAZORPAY_KEY_SECRET || "";

      if (!keyId || !keySecret) {
        return res.status(503).json({
          code: "RAZORPAY_NOT_CONFIGURED",
          message: "Razorpay credentials are not configured.",
        });
      }

      // Initialize Razorpay
      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const options = {
        amount: amount * 100, // amount in the smallest currency unit (paise)
        currency,
        receipt: `receipt_${Date.now()}`,
      };

      const order = await razorpay.orders.create(options);

      res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId,
      });
    } catch (error: any) {
      const statusCode = error?.statusCode || 500;
      const errorDesc =
        error?.error?.description || error?.message || "Failed to create payment order";
      console.error("Razorpay Error Details:", JSON.stringify(error, null, 2));

      if (statusCode === 401) {
        return res.status(401).json({
          code: "RAZORPAY_AUTH_FAILED",
          message: "Razorpay authentication failed.",
          details: errorDesc,
        });
      }

      res.status(statusCode).json({
        code: "RAZORPAY_ORDER_FAILED",
        message: "Failed to create payment order",
        details: errorDesc,
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
