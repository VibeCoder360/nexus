import { Router, type IRouter } from "express";
import { pool } from "@workspace/db";
import { getUncachableStripeClient } from "../lib/stripeClient";
import { requireAuth, ensureUserAndCustomer } from "../lib/auth";
import { getAppBaseUrl } from "../lib/appUrl";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/billing/plans", async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        pr.id AS price_id,
        pr.product AS product_id,
        pr.unit_amount,
        pr.currency,
        pr.recurring,
        pr.metadata AS price_metadata,
        p.name AS product_name,
        p.description AS product_description,
        p.metadata AS product_metadata,
        p.active AS product_active
      FROM stripe.prices pr
      JOIN stripe.products p ON p.id = pr.product
      WHERE pr.active = true
        AND p.active = true
        AND pr.type = 'recurring'
        AND pr.recurring ->> 'interval' = 'month'
      ORDER BY pr.unit_amount ASC NULLS FIRST
    `);

    const plans = result.rows.map((row: any) => {
      const recurring = row.recurring || {};
      const productMetadata = row.product_metadata || {};
      const featuresRaw = productMetadata.features;
      let features: string[] = [];
      if (typeof featuresRaw === "string") {
        features = featuresRaw
          .split("|")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return {
        productId: row.product_id,
        priceId: row.price_id,
        name: row.product_name,
        description: row.product_description,
        unitAmount: row.unit_amount ?? 0,
        currency: row.currency,
        interval: recurring.interval ?? "month",
        features,
        agent: productMetadata.agent ?? null,
        highlight: productMetadata.highlight === "true",
      };
    });

    res.json(plans);
  } catch (err) {
    logger.error({ err }, "Failed to load plans");
    res.status(500).json({ error: "Failed to load plans" });
  }
});

router.post("/billing/checkout", requireAuth, async (req, res) => {
  try {
    const { priceId } = req.body ?? {};
    if (!priceId || typeof priceId !== "string") {
      res.status(400).json({ error: "priceId is required" });
      return;
    }

    const { stripeCustomerId } = await ensureUserAndCustomer(req);
    const stripe = await getUncachableStripeClient();

    const origin = getAppBaseUrl();

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: stripeCustomerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      allow_promotion_codes: true,
    });

    res.json({ url: session.url ?? "", sessionId: session.id });
  } catch (err) {
    logger.error({ err }, "Failed to create checkout session");
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});

router.post("/billing/portal", requireAuth, async (req, res) => {
  try {
    const { stripeCustomerId } = await ensureUserAndCustomer(req);
    const stripe = await getUncachableStripeClient();

    const origin = getAppBaseUrl();

    const session = await stripe.billingPortal.sessions.create({
      customer: stripeCustomerId,
      return_url: `${origin}/app`,
    });

    res.json({ url: session.url });
  } catch (err) {
    logger.error({ err }, "Failed to create portal session");
    res.status(500).json({ error: "Failed to create portal session" });
  }
});

export default router;
