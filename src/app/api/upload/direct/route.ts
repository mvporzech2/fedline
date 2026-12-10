import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { getSessionUserId } from "@/lib/session";
import { DIRECT_MAX, UPLOAD_RULES, type UploadKind } from "@/lib/uploads";
import { BLOB_TIMEOUT_MS, explainBlobError } from "@/lib/blob-diagnose";
import { newKey, putObject, s3Configured } from "@/lib/storage";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Backup upload path: the file goes through our server instead of straight from the browser.
 * Used when the direct browser upload fails or stalls.
 */
export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ ok: false, code: "auth", message: "Not logged in" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const kind = form?.get("kind") as UploadKind | null;
  const rule = kind ? UPLOAD_RULES[kind] : undefined;
  if (!rule || !(file instanceof File)) return NextResponse.json({ ok: false, code: "bad_request", message: "Missing file" }, { status: 400 });

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const typeOk = rule.types.includes(file.type) || (kind === "cursor" && ["cur", "ico"].includes(ext)) || (kind === "audio" && ["mp3", "m4a"].includes(ext));
  if (!typeOk) return NextResponse.json({ ok: false, code: "type", message: file.type }, { status: 415 });
  if (file.size > Math.min(rule.maxBytes, DIRECT_MAX)) return NextResponse.json({ ok: false, code: "size", message: String(file.size) }, { status: 413 });

  if (s3Configured()) {
    try {
      const url = await putObject(newKey(kind!, userId, file.name), new Uint8Array(await file.arrayBuffer()), file.type || "application/octet-stream");
      return NextResponse.json({ ok: true, url });
    } catch (e) {
      const err = e as { name?: string; message?: string; $metadata?: { httpStatusCode?: number } };
      console.error("[upload/direct] bucket upload failed", err.name, err.message);
      const code = err.$metadata?.httpStatusCode === 403 || err.name === "AccessDenied" || err.name === "InvalidAccessKeyId" || err.name === "SignatureDoesNotMatch" ? "s3_auth" : err.name === "NoSuchBucket" ? "s3_bucket" : "s3_failed";
      return NextResponse.json({ ok: false, code, message: `${err.name}: ${err.message}` }, { status: 500 });
    }
  }

  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60) || "file";
  try {
    const blob = await put(`${kind}/${safe}`, file, { access: "public", addRandomSuffix: true, contentType: file.type || undefined, abortSignal: AbortSignal.timeout(BLOB_TIMEOUT_MS) });
    // a private store hands out URLs nobody else can open: the page can't show those
    if (!/\.public\.blob\.vercel-storage\.com$/.test(new URL(blob.url).hostname)) {
      return NextResponse.json({ ok: false, code: "private_store", message: new URL(blob.url).hostname }, { status: 500 });
    }
    return NextResponse.json({ ok: true, url: blob.url });
  } catch (e) {
    const x = explainBlobError(e);
    console.error("[upload/direct] failed", x.code, x.message);
    return NextResponse.json({ ok: false, ...x }, { status: 500 });
  }
}
