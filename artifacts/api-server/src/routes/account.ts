import { Router, type IRouter } from "express";
import { pool } from "@workspace/db";
import { requireAuth, ensureUserAndCustomer } from "../lib/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/account/me", requireAuth, async (req, res) => {
  try {
    const { userId, email, stripeCustomerId } =
      await ensureUserAndCustomer(req);

    const result = await pool.query(
      `
      SELECT
        s.id,
        s.status,
        s.current_period_end,
        s.cancel_at_period_end,
        s.metadata AS sub_metadata,
        si_data.price_id,
        pr.product AS product_id,
        p.name AS product_name,
        pr.unit_amount,
        pr.currency,
        pr.recurring
      FROM stripe.subscriptions s
      LEFT JOIN LATERAL (
        SELECT (item ->> 'price' )::text AS raw_price,
               (item -> 'price' ->> 'id')::text AS price_id
        FROM jsonb_array_elements(
          COALESCE(s.items -> 'data', '[]'::jsonb)
        ) AS item
        LIMIT 1
      ) si_data ON true
      LEFT JOIN stripe.prices pr ON pr.id = COALESCE(si_data.price_id, si_data.raw_price)
      LEFT JOIN stripe.products p ON p.id = pr.product
      WHERE s.customer = $1
        AND s.status IN ('active', 'trialing', 'past_due')
      ORDER BY s.created DESC
      LIMIT 1
      `,
      [stripeCustomerId],
    );

    const row = result.rows[0];
    let subscription = null;
    if (row) {
      const recurring = row.recurring || {};
      subscription = {
        id: row.id,
        status: row.status,
        currentPeriodEnd: row.current_period_end ?? null,
        cancelAtPeriodEnd: !!row.cancel_at_period_end,
        priceId: row.price_id ?? null,
        productId: row.product_id ?? null,
        productName: row.product_name ?? null,
        unitAmount: row.unit_amount ?? null,
        currency: row.currency ?? null,
        interval: recurring.interval ?? null,
      };
    }

    res.json({
      userId,
      email,
      stripeCustomerId,
      subscription,
    });
  } catch (err) {
    logger.error({ err }, "Failed to load account");
    res.status(500).json({ error: "Failed to load account" });
  }
});

export default router;
