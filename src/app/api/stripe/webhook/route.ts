import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { grantPremium } from "@/lib/data";
import { isPaidPremiumSession, stripe } from "@/lib/stripe";

/**
 * Stripe → FedLine. Grants Premium when a Checkout is paid, including delayed methods
 * such as Przelewy24 (async_payment_succeeded).
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get("stripe-signature");
  if (!secret || !sig) return new NextResponse("Missing signature or secret", { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await req.text(), sig, secret);
  } catch (e) {
    console.error("[stripe] bad signature", e);
    return new NextResponse("Bad signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (isPaidPremiumSession(session)) {
      await grantPremium(session.metadata!.userId, session.id);
      console.log(`[stripe] premium granted to ${session.metadata!.userId}`);
    }
  }
  return NextResponse.json({ received: true });
}
