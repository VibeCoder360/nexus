#!/usr/bin/env node
/**
 * Seed Stripe with TaskFlowPro products & monthly subscription prices.
 * Idempotent: looks up by lookup_key on prices.
 */
import Stripe from "stripe";

async function getSecretKey() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? "depl " + process.env.WEB_REPL_RENEWAL
      : null;
  if (!xReplitToken) throw new Error("X-Replit-Token not found");

  const url = new URL(`https://${hostname}/api/v2/connection`);
  url.searchParams.set("include_secrets", "true");
  url.searchParams.set("connector_names", "stripe");
  url.searchParams.set(
    "environment",
    process.env.REPLIT_DEPLOYMENT === "1" ? "production" : "development",
  );

  const r = await fetch(url.toString(), {
    headers: { Accept: "application/json", "X-Replit-Token": xReplitToken },
  });
  const data = await r.json();
  const secret = data.items?.[0]?.settings?.secret;
  if (!secret) throw new Error("Stripe secret not found");
  return secret;
}

const PLANS = [
  {
    lookup_key: "taskflowpro_starter_monthly",
    productName: "Starter",
    productDescription:
      "Everything a focused individual needs to ship work and track progress.",
    unit_amount: 1200,
    metadata: {
      agent: "",
      highlight: "false",
      features: [
        "Unlimited personal projects",
        "Kanban boards with custom columns",
        "End-to-end encrypted task data",
        "Email support",
      ].join("|"),
    },
  },
  {
    lookup_key: "taskflowpro_openclaw_monthly",
    productName: "Openclaw",
    productDescription:
      "Hire the openclaw agent to draft, triage, and refine work alongside you.",
    unit_amount: 2900,
    metadata: {
      agent: "openclaw",
      highlight: "true",
      features: [
        "Everything in Starter",
        "Openclaw agent: draft, triage, summarize",
        "Bring your own model (OpenAI, Anthropic, local)",
        "Custom workflow rules and automations",
        "Organization workspaces (up to 10 seats)",
        "Priority support",
      ].join("|"),
    },
  },
  {
    lookup_key: "taskflowpro_hermes_monthly",
    productName: "Hermes",
    productDescription:
      "The Hermes agent runs autonomous workflows across your boards 24/7.",
    unit_amount: 7900,
    metadata: {
      agent: "hermes",
      highlight: "false",
      features: [
        "Everything in Openclaw",
        "Hermes agent: autonomous, multi-step workflows",
        "Cross-project planning and dependency resolution",
        "Custom agent personas and skill packs",
        "Unlimited organization seats",
        "SSO + audit log + dedicated infra option",
      ].join("|"),
    },
  },
];

async function main() {
  const stripe = new Stripe(await getSecretKey(), {
    apiVersion: "2025-08-27.basil",
  });

  for (const plan of PLANS) {
    let price = null;
    const existing = await stripe.prices.list({
      lookup_keys: [plan.lookup_key],
      active: true,
      limit: 1,
    });
    if (existing.data.length > 0) {
      price = existing.data[0];
      console.log(`exists  ${plan.lookup_key} -> ${price.id}`);
    } else {
      const product = await stripe.products.create({
        name: plan.productName,
        description: plan.productDescription,
        metadata: plan.metadata,
      });
      price = await stripe.prices.create({
        product: product.id,
        unit_amount: plan.unit_amount,
        currency: "usd",
        recurring: { interval: "month" },
        lookup_key: plan.lookup_key,
        nickname: `${plan.productName} Monthly`,
      });
      console.log(`created ${plan.lookup_key} -> ${price.id}`);
    }

    await stripe.products.update(price.product, {
      name: plan.productName,
      description: plan.productDescription,
      metadata: plan.metadata,
    });
  }

  console.log("done");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
