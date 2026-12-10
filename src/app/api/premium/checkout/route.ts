import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/data";
import { appUrl } from "@/lib/discord";
import { getLocale } from "@/lib/i18n/server";
import { PREMIUM_AMOUNT, PREMIUM_CURRENCY, stripe } from "@/lib/stripe";
import { PREMIUM_SALES_OPEN } from "@/lib/premium-sales";

const NAMES = {
  pl: { name: "FedLine Premium", desc: "Ramki avatara, efekty kursora, animacje wejścia i widżety. Jednorazowo, na zawsze." },
  en: { name: "FedLine Premium", desc: "Avatar frames, cursor effects, entry animations and widgets. One-time, forever." },
  uk: { name: "FedLine Premium", desc: "Рамки аватара, ефекти курсора, анімації входу та віджети. Одноразово, назавжди." },
};

/** Starts a Stripe Checkout for Premium and returns its URL. */
export async function POST(req: Request) {
  if (!PREMIUM_SALES_OPEN) return NextResponse.json({ ok: false, reason: "paused" }, { status: 503 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, reason: "auth" }, { status: 401 });
  if (user.premiumSince) return NextResponse.json({ ok: false, reason: "already" }, { status: 409 });
  const body = (await req.json().catch(() => ({}))) as { consent?: boolean };
  if (body.consent !== true) return NextResponse.json({ ok: false, reason: "consent" }, { status: 400 });
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ ok: false, reason: "config" }, { status: 500 });

  const base = appUrl(req);
  const locale = await getLocale();
  const copy = NAMES[locale];
  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: PREMIUM_CURRENCY,
            unit_amount: PREMIUM_AMOUNT,
            product_data: { name: copy.name, description: copy.desc, images: [`${base}/logo-512.png`] },
          },
        },
      ],
      client_reference_id: user.id,
      metadata: { userId: user.id, product: "premium", consent: new Date().toISOString() },
      payment_intent_data: { metadata: { userId: user.id, product: "premium" } },
      success_url: `${base}/panel?premium=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/panel?premium=cancel`,
      locale: locale === "uk" ? "auto" : locale,
    });
    return NextResponse.json({ ok: true, url: session.url });
  } catch (e) {
    console.error("[premium] checkout failed", e);
    return NextResponse.json({ ok: false, reason: "stripe" }, { status: 502 });
  }
}
