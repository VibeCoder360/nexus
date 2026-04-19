import { runMigrations, StripeSync } from "stripe-replit-sync";
import { getStripeSecretKey } from "./stripeClient";
import { logger } from "./logger";

let stripeSync: StripeSync | null = null;
let initPromise: Promise<StripeSync> | null = null;

async function init(): Promise<StripeSync> {
  if (stripeSync) return stripeSync;
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required");

  const secretKey = await getStripeSecretKey();

  await runMigrations({ databaseUrl });

  stripeSync = new StripeSync({
    poolConfig: {
      connectionString: databaseUrl,
      max: 2,
    },
    stripeSecretKey: secretKey,
  });

  return stripeSync;
}

export async function getStripeSync(): Promise<StripeSync> {
  if (stripeSync) return stripeSync;
  if (!initPromise) initPromise = init();
  return initPromise;
}

export async function startStripeBackfill(): Promise<void> {
  try {
    const sync = await getStripeSync();
    void sync
      .syncBackfill({ object: "all" })
      .then(() => logger.info("Stripe backfill complete"))
      .catch((err) => logger.error({ err }, "Stripe backfill failed"));
  } catch (err) {
    logger.error({ err }, "Failed to start Stripe sync");
  }
}
