import type { Request, Response, NextFunction } from "express";
import { getAuth, clerkClient } from "@clerk/express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getUncachableStripeClient } from "./stripeClient";

export interface AuthedRequest extends Request {
  userId: string;
}

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const auth = getAuth(req);
  const userId = (auth?.sessionClaims as any)?.userId || auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  (req as AuthedRequest).userId = userId;
  next();
}

export async function ensureUserAndCustomer(
  req: Request,
): Promise<{ userId: string; email: string | null; stripeCustomerId: string }> {
  const userId = (req as AuthedRequest).userId;
  if (!userId) throw new Error("requireAuth must run first");

  const existing = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);

  if (existing[0]?.stripeCustomerId) {
    return {
      userId,
      email: existing[0].email,
      stripeCustomerId: existing[0].stripeCustomerId,
    };
  }

  const clerkUser = await clerkClient.users.getUser(userId);
  const email =
    clerkUser.emailAddresses.find(
      (e) => e.id === clerkUser.primaryEmailAddressId,
    )?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    null;
  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
    undefined;

  const stripe = await getUncachableStripeClient();

  // Reuse pre-existing Stripe customer keyed by clerkUserId metadata if present.
  const search = await stripe.customers.search({
    query: `metadata['clerkUserId']:'${userId}'`,
    limit: 1,
  });
  let customerId = search.data[0]?.id ?? null;

  if (!customerId) {
    const created = await stripe.customers.create({
      email: email ?? undefined,
      name,
      metadata: { clerkUserId: userId },
    });
    customerId = created.id;
  }

  // Race-safe: insert-or-do-nothing on (id), then re-read. The unique index
  // on stripe_customer_id additionally prevents two users mapping to the same
  // Stripe customer. If our insert lost the race, delete the orphan customer
  // we just created in Stripe.
  await db
    .insert(usersTable)
    .values({
      id: userId,
      email,
      stripeCustomerId: customerId,
    })
    .onConflictDoNothing({ target: usersTable.id });

  const reread = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);

  let finalId = reread[0]?.stripeCustomerId ?? customerId;

  if (!reread[0]?.stripeCustomerId) {
    // Row exists but no stripeCustomerId yet; claim it.
    await db
      .update(usersTable)
      .set({ stripeCustomerId: customerId, email })
      .where(eq(usersTable.id, userId));
    finalId = customerId;
  } else if (finalId !== customerId) {
    // We lost the race — clean up the orphan customer we just created.
    try {
      await stripe.customers.del(customerId);
    } catch {
      // best-effort
    }
  }

  return { userId, email, stripeCustomerId: finalId };
}
