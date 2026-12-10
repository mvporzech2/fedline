import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { UPLOAD_RULES, type UploadKind } from "@/lib/uploads";
import { newKey, presignPut, publicUrl, s3Configured } from "@/lib/storage";

export const runtime = "nodejs";

const hits = new Map<string, number[]>();

/**
 * POST { kind, name, type, size } → a short-lived link the browser uploads the file to.
 * { mode: "blob" } means no bucket is configured and the old Vercel Blob path is used.
 */
export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ ok: false, code: "auth" }, { status: 401 });
  if (!s3Configured()) return NextResponse.json({ ok: true, mode: "blob" });

  const now = Date.now();
  const list = (hits.get(userId) ?? []).filter((t) => now - t < 3_600_000);
  if (list.length >= 120) return NextResponse.json({ ok: false, code: "limit" }, { status: 429 });
  list.push(now);
  hits.set(userId, list);
  if (hits.size > 5000) hits.clear();

  const b = (await req.json().catch(() => ({}))) as { kind?: string; name?: string; type?: string; size?: number };
  const kind = b.kind as UploadKind;
  const rule = UPLOAD_RULES[kind];
  if (!rule || typeof b.name !== "string" || typeof b.size !== "number" || !Number.isInteger(b.size) || b.size <= 0) {
    return NextResponse.json({ ok: false, code: "bad_request" }, { status: 400 });
  }
  const ext = b.name.split(".").pop()?.toLowerCase() ?? "";
  let type = typeof b.type === "string" ? b.type : "";
  if (!rule.types.includes(type)) {
    // some systems send .cur/.ico/.mp3/.m4a without a usable type
    if (kind === "cursor" && ["cur", "ico"].includes(ext)) type = "image/x-icon";
    else if (kind === "audio" && ext === "mp3") type = "audio/mpeg";
    else if (kind === "audio" && ext === "m4a") type = "audio/mp4";
    else return NextResponse.json({ ok: false, code: "type" }, { status: 415 });
  }
  if (b.size > rule.maxBytes) return NextResponse.json({ ok: false, code: "size" }, { status: 413 });

  const key = newKey(kind, userId, b.name);
  try {
    const uploadUrl = await presignPut(key, type, b.size);
    return NextResponse.json({ ok: true, mode: "s3", uploadUrl, contentType: type, url: publicUrl(key) });
  } catch (e) {
    console.error("[upload/sign]", e);
    return NextResponse.json({ ok: false, code: "sign_failed", message: (e as Error).message }, { status: 500 });
  }
}
