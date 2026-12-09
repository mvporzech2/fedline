import "server-only";
import Stripe from "stripe";

/** 19,99 zł, charged once. */
export const PREMIUM_AMOUNT = 1999;
export const PREMIUM_CURRENCY = "pln";

let client: Stripe | null = null;

export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  if (!client) client = new Stripe(key);
  return client;
}

/** A Checkout Session pays for Premium when it was paid in full for this user. */
export function isPaidPremiumSession(s: Stripe.Checkout.Session, userId?: string) {
  return (
    s.payment_status === "paid" &&
    s.metadata?.product === "premium" &&
    !!s.metadata?.userId &&
    (userId === undefined || s.metadata.userId === userId) &&
    s.amount_total === PREMIUM_AMOUNT &&
    s.currency === PREMIUM_CURRENCY
  );
}
