import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { codeRedemptions, db, ensureSchema, premiumCodes, users } from "@/db";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

export function generateCode() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `FL-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

/** "fl abcd-efgh ijkl" → "FL-ABCD-EFGH-IJKL" */
export function normalizeCode(raw: string) {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const body = s.startsWith("FL") ? s.slice(2) : s;
  if (body.length !== 12) return null;
  return `FL-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

export type RedeemResult = "ok" | "invalid" | "used" | "expired" | "already" | "premium";

export async function redeemCode(userId: string, raw: string): Promise<RedeemResult> {
  const code = normalizeCode(raw);
  if (!code) return "invalid";
  await ensureSchema();
  return db().transaction(async (tx) => {
    const [u] = await tx.select({ premiumSince: users.premiumSince }).from(users).where(eq(users.id, userId)).limit(1);
    if (!u) return "invalid";
    if (u.premiumSince) return "premium";
    const [c] = await tx.select().from(premiumCodes).where(eq(premiumCodes.code, code)).for("update").limit(1);
    if (!c || c.disabled) return "invalid";
    if (c.expiresAt && c.expiresAt.getTime() < Date.now()) return "expired";
    if (c.uses >= c.maxUses) return "used";
    const inserted = await tx.insert(codeRedemptions).values({ code, userId }).onConflictDoNothing().returning({ code: codeRedemptions.code });
    if (!inserted.length) return "already";
    await tx.update(premiumCodes).set({ uses: sql`${premiumCodes.uses} + 1` }).where(and(eq(premiumCodes.code, code)));
    await tx
      .update(users)
      .set({ premiumSince: sql`coalesce(${users.premiumSince}, now())`, premiumPaymentId: `code:${code}` })
      .where(eq(users.id, userId));
    return "ok";
  });
}
