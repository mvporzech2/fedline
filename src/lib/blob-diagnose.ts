import "server-only";

// The Blob SDK retries failed requests 10 times with growing pauses (~17 minutes in total).
// For uploads someone is waiting on, a few quick retries are enough.
process.env.VERCEL_BLOB_RETRIES ??= "3";

/** Abort Blob calls that take longer than this. */
export const BLOB_TIMEOUT_MS = 25_000;

/** Turns Vercel Blob errors into something a person can act on (used by uploads and the admin check). */
export function explainBlobError(e: unknown): { code: string; message: string } {
  const err = e as { name?: string; message?: string };
  const name = err?.name ?? "Error";
  const msg = err?.message ?? String(e);
  const m = msg.toLowerCase();
  if (name === "TimeoutError" || name === "BlobRequestAbortedError" || m.includes("aborted") || m.includes("timeout")) return { code: "stalled", message: msg };
  if (m.includes("fetch failed") || m.includes("econn") || m.includes("network")) return { code: "blob_unreachable", message: msg };
  if (m.includes("no blob credentials") || m.includes("no read-write token")) return { code: "no_token", message: msg };
  if (m.includes("private")) return { code: "private_store", message: msg };
  if (m.includes("oidc")) return { code: "oidc", message: msg };
  if (name === "BlobStoreSuspendedError" || m.includes("suspended")) return { code: "suspended", message: msg };
  if (name === "BlobStoreNotFoundError" || m.includes("store does not exist") || m.includes("not found")) return { code: "store_missing", message: msg };
  if (name === "BlobAccessError" || m.includes("access denied") || m.includes("forbidden")) return { code: "forbidden", message: msg };
  if (name === "BlobContentTypeNotAllowedError") return { code: "type", message: msg };
  if (name === "BlobFileTooLargeError") return { code: "size", message: msg };
  return { code: "unknown", message: `${name}: ${msg}` };
}

/** What is configured for Blob in this deployment (names only, never values). */
export function blobEnv() {
  const rw = process.env.BLOB_READ_WRITE_TOKEN ?? "";
  return {
    readWriteToken: !!rw,
    tokenLooksValid: /^vercel_blob_rw_[A-Za-z0-9]+_/.test(rw),
    storeIdFromToken: rw.split("_")[3] ?? null,
    blobStoreId: !!process.env.BLOB_STORE_ID,
    oidc: !!process.env.VERCEL_OIDC_TOKEN,
  };
}
