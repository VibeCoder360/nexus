import { Router, type IRouter } from "express";
import express from "express";
import { getStripeSync } from "../lib/stripeSync";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.post(
  "/webhooks/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const sig = req.headers["stripe-signature"] as string | undefined;
      const sync = await getStripeSync();
      await sync.processWebhook(req.body, sig);
      res.json({ received: true });
    } catch (err) {
      logger.error({ err }, "Stripe webhook processing failed");
      res.status(400).json({ error: "Webhook handler failed" });
    }
  },
);

export default router;
