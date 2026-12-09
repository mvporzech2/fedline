import { NextResponse } from "next/server";
import { appUrl } from "@/lib/discord";

export async function GET(req: Request) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) return new NextResponse("DISCORD_CLIENT_ID is not set", { status: 500 });
  const url = new URL(req.url);
  const next = url.searchParams.get("next") ?? "/panel";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/panel";
  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: `${appUrl(req)}/api/auth/callback`,
    scope: "identify",
    state,
    prompt: "none",
  });
  const res = NextResponse.redirect(`https://discord.com/oauth2/authorize?${params}`);
  const opts = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 600 };
  res.cookies.set("fl_oauth_state", state, opts);
  res.cookies.set("fl_oauth_next", safeNext, opts);
  return res;
}
