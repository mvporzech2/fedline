/**
 * Premium can be bought only when NEXT_PUBLIC_PREMIUM_SALES is "on" (set on Vercel, then redeploy).
 * While sales are paused, Premium still works for people who have it and codes can still be redeemed.
 */
export const PREMIUM_SALES_OPEN = process.env.NEXT_PUBLIC_PREMIUM_SALES === "on";
