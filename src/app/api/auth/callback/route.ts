import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db, ensureSchema, users } from "@/db";
import { appUrl } from "@/lib/discord";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";

type DiscordUser = { id: string; username: string; global_name: string | null; avatar: string | null; banner?: string | null; locale?: string };

export async function GET(req: Request) {
  const base = appUrl(req);
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const expected = jar.get("fl_oauth_state")?.value;
  const next = jar.get("fl_oauth_next")?.value ?? "/panel";

  const fail = (reason: string, detail?: unknown) => {
    console.error(`[auth] login failed: ${reason}`, detail ?? "");
    return NextResponse.redirect(`${base}/panel?error=login&reason=${encodeURIComponent(reason)}`);
  };

  const discordError = url.searchParams.get("error");
  if (discordError) return fail(`discord_${discordError}`, url.searchParams.get("error_description"));
  if (!process.env.DISCORD_CLIENT_ID || !process.env.DISCORD_CLIENT_SECRET) return fail("config_discord");
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 16) return fail("config_auth_secret");
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) return fail("config_database_url");
  if (!code || !state) return fail("missing_code");
  if (!expected || state !== expected) {
    return fail("state", { host: url.host, hasCookie: !!expected, hint: "Start the login on the same domain as APP_URL" });
  }

  let me: DiscordUser;
  try {
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: `${base}/api/auth/callback`,
      }),
    });
    if (!tokenRes.ok) return fail(`token_${tokenRes.status}`, await tokenRes.text().catch(() => ""));
    const token = (await tokenRes.json()) as { access_token: string; token_type: string };

    const meRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `${token.token_type} ${token.access_token}` },
    });
    if (!meRes.ok) return fail(`user_${meRes.status}`, await meRes.text().catch(() => ""));
    me = (await meRes.json()) as DiscordUser;
  } catch (e) {
    return fail("discord_network", e);
  }

  try {
    await ensureSchema();
    await db()
      .insert(users)
      .values({ id: me.id, username: me.username, globalName: me.global_name, avatar: me.avatar, banner: me.banner ?? null, locale: me.locale ?? null })
      .onConflictDoUpdate({
        target: users.id,
        set: { username: me.username, globalName: me.global_name, avatar: me.avatar, banner: me.banner ?? null, lastLoginAt: new Date() },
      });
  } catch (e) {
    const c = ((e as { cause?: unknown })?.cause ?? e) as { code?: string; message?: string };
    const msg = String(c?.message ?? "");
    let reason = "db";
    if (c?.code === "42P01" || /relation .* does not exist/i.test(msg)) reason = "db_no_tables";
    else if (c?.code === "28P01") reason = "db_bad_password";
    else if (typeof c?.code === "string" && /^[A-Z0-9_]{3,20}$/.test(c.code)) reason = `db_${c.code}`;
    return fail(reason, e);
  }

  const res = NextResponse.redirect(`${base}${next}`);
  res.cookies.set(SESSION_COOKIE, await createSessionToken(me.id), sessionCookieOptions);
  res.cookies.delete("fl_oauth_state");
  res.cookies.delete("fl_oauth_next");
  return res;
}
