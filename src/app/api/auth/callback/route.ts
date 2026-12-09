import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db, users } from "@/db";
import { appUrl } from "@/lib/discord";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";

type DiscordUser = { id: string; username: string; global_name: string | null; avatar: string | null; locale?: string };

export async function GET(req: Request) {
  const base = appUrl(req);
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const expected = jar.get("fl_oauth_state")?.value;
  const next = jar.get("fl_oauth_next")?.value ?? "/panel";
  const fail = () => NextResponse.redirect(`${base}/panel?error=login`);

  if (!code || !state || !expected || state !== expected) return fail();

  try {
    const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID!,
        client_secret: process.env.DISCORD_CLIENT_SECRET!,
        grant_type: "authorization_code",
        code,
        redirect_uri: `${base}/api/auth/callback`,
      }),
    });
    if (!tokenRes.ok) return fail();
    const token = (await tokenRes.json()) as { access_token: string; token_type: string };

    const meRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `${token.token_type} ${token.access_token}` },
    });
    if (!meRes.ok) return fail();
    const me = (await meRes.json()) as DiscordUser;

    await db()
      .insert(users)
      .values({ id: me.id, username: me.username, globalName: me.global_name, avatar: me.avatar, locale: me.locale ?? null })
      .onConflictDoUpdate({
        target: users.id,
        set: { username: me.username, globalName: me.global_name, avatar: me.avatar, lastLoginAt: new Date() },
      });

    const res = NextResponse.redirect(`${base}${next}`);
    res.cookies.set(SESSION_COOKIE, await createSessionToken(me.id), sessionCookieOptions);
    res.cookies.delete("fl_oauth_state");
    res.cookies.delete("fl_oauth_next");
    return res;
  } catch (e) {
    console.error("Discord callback failed", e);
    return fail();
  }
}
