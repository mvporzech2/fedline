export function discordAvatarUrl(id: string, hash: string | null | undefined, size = 256) {
  if (!hash) {
    let idx = 0;
    try {
      idx = Number((BigInt(id) >> BigInt(22)) % BigInt(6));
    } catch {}
    return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
  }
  const ext = hash.startsWith("a_") ? "gif" : "webp";
  return `https://cdn.discordapp.com/avatars/${id}/${hash}.${ext}?size=${size}`;
}

export function discordBannerUrl(id: string, hash: string | null | undefined, size = 600) {
  if (!hash) return null;
  const ext = hash.startsWith("a_") ? "gif" : "webp";
  return `https://cdn.discordapp.com/banners/${id}/${hash}.${ext}?size=${size}`;
}

/** Discord snowflakes encode the account creation time. */
export function discordCreatedAt(id: string): Date | null {
  try {
    return new Date(Number((BigInt(id) >> BigInt(22)) + BigInt(1420070400000)));
  } catch {
    return null;
  }
}

export function appUrl(req?: Request) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (req) return new URL(req.url).origin;
  return "http://localhost:3000";
}
