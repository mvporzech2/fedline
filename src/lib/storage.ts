import "server-only";
import { randomBytes } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { del as blobDel } from "@vercel/blob";
import { FILES_URL } from "./settings";

/**
 * File storage. Uses any S3-compatible bucket (Cloudflare R2, Backblaze B2, Hetzner…) when
 * these variables are set, otherwise falls back to Vercel Blob:
 *
 *   S3_ENDPOINT            https://<ACCOUNT_ID>.r2.cloudflarestorage.com
 *   S3_BUCKET              fedline
 *   S3_ACCESS_KEY_ID       …
 *   S3_SECRET_ACCESS_KEY   …
 *   NEXT_PUBLIC_FILES_URL  https://pub-xxxx.r2.dev  or  https://cdn.fedline.pl
 */

export function s3Configured() {
  return !!(process.env.S3_ENDPOINT && process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY && FILES_URL);
}

let client: S3Client | null = null;
function s3() {
  client ??= new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
    // newer SDKs add checksums by default; they break browser uploads with presigned URLs
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
  });
  return client;
}

const bucket = () => process.env.S3_BUCKET!;

/** Storage key for a new file: kind/user/random-name.ext */
export function newKey(kind: string, userId: string, fileName: string) {
  const safe = fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60) || "file";
  return `${kind}/${userId}/${Date.now().toString(36)}${randomBytes(4).toString("hex")}-${safe}`;
}

export const publicUrl = (key: string) => `${FILES_URL}/${key.split("/").map(encodeURIComponent).join("/")}`;

/** A link the browser can PUT the file to directly. Type and exact size are part of the signature. */
export async function presignPut(key: string, contentType: string, size: number) {
  const cmd = new PutObjectCommand({ Bucket: bucket(), Key: key, ContentType: contentType, ContentLength: size, CacheControl: "public, max-age=31536000, immutable" });
  return getSignedUrl(s3(), cmd, { expiresIn: 600, signableHeaders: new Set(["content-type", "content-length"]) });
}

/** Server-side upload (backup path and the admin check). */
export async function putObject(key: string, body: Uint8Array | Buffer, contentType: string) {
  await s3().send(
    new PutObjectCommand({ Bucket: bucket(), Key: key, Body: body, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable" }),
    { abortSignal: AbortSignal.timeout(25_000) },
  );
  return publicUrl(key);
}

function keyFromUrl(url: string): string | null {
  if (!FILES_URL || !url.startsWith(`${FILES_URL}/`)) return null;
  return url
    .slice(FILES_URL.length + 1)
    .split("/")
    .map((p) => decodeURIComponent(p))
    .join("/");
}

/** Deletes files we stored, wherever they live (R2 or the old Vercel Blob). Never throws. */
export async function deleteAssets(urls: (string | null | undefined)[]) {
  const list = [...new Set(urls.filter((u): u is string => typeof u === "string" && !!u))];
  if (!list.length) return;
  const keys = list.map(keyFromUrl).filter((k): k is string => !!k);
  const blobs = list.filter((u) => {
    try {
      return new URL(u).hostname.endsWith(".public.blob.vercel-storage.com");
    } catch {
      return false;
    }
  });
  if (keys.length && s3Configured()) {
    // one by one: a handful of files at most, and it avoids the checksum rules of batch deletes
    await Promise.all(
      keys.map((Key) => s3().send(new DeleteObjectCommand({ Bucket: bucket(), Key })).catch((e) => console.warn("[storage] delete failed", Key, e))),
    );
  }
  if (blobs.length && process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await blobDel(blobs);
    } catch (e) {
      console.warn("[storage] blob delete failed", e);
    }
  }
}
