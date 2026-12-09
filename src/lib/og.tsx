import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { BADGE_MAP, type BadgeId } from "./badges";
import { hexToRgb, isAllowedAssetUrl } from "./settings";
import type { CrewBadge, CrewMemberView, CrewPublic } from "./crew-shared";

/** Link previews (Discord, Messenger, X…) for profiles and crews. 1200×630 PNG. */

export const OG_SIZE = { width: 1200, height: 630 };
const HEADERS = { "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" };

const dir = path.join(process.cwd(), "assets", "og");

type Font = { name: string; data: Buffer; weight: 400 | 600 | 700; style: "normal" };
let fontsP: Promise<Font[]> | null = null;
function fonts() {
  fontsP ??= (async () => {
    // one file per weight, each with Latin, Polish and Cyrillic letters
    const list: [string, string, 400 | 600 | 700][] = [
      ["Unbounded", "unbounded-700.ttf", 700],
      ["Onest", "onest-400.ttf", 400],
      ["Onest", "onest-600.ttf", 600],
    ];
    return Promise.all(list.map(async ([name, file, weight]) => ({ name, data: await readFile(path.join(dir, file)), weight, style: "normal" as const })));
  })().catch((e) => {
    fontsP = null;
    throw e;
  });
  return fontsP;
}

let logoP: Promise<string> | null = null;
function logo() {
  logoP ??= readFile(path.join(process.cwd(), "public", "logo-256.png")).then((b) => `data:image/png;base64,${b.toString("base64")}`);
  return logoP;
}

function allowedImage(url: string) {
  if (isAllowedAssetUrl(url)) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "cdn.discordapp.com";
  } catch {
    return false;
  }
}

/** Downloads an image (our Blob store or Discord's CDN only) and converts it for the renderer. */
async function image(url: string | null | undefined, w: number, h: number, format: "png" | "jpeg" = "png"): Promise<string | null> {
  if (!url || !allowedImage(url)) return null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(4000), redirect: "manual" });
    if (!r.ok) return null;
    if (Number(r.headers.get("content-length") || 0) > 15_000_000) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    const pipeline = sharp(buf, { animated: false, limitInputPixels: 40_000_000 }).resize(w, h, { fit: "cover" });
    const out = format === "jpeg" ? await pipeline.jpeg({ quality: 78 }).toBuffer() : await pipeline.png().toBuffer();
    return `data:image/${format};base64,${out.toString("base64")}`;
  } catch (e) {
    console.warn("[og] image failed", url, (e as Error).message);
    return null;
  }
}

const svgUri = (d: string, color: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${color}" d="${d}"/></svg>`)}`;

const clip = (s: string, n: number) => {
  const one = s.replace(/\s+/g, " ").trim();
  return one.length > n ? `${one.slice(0, n - 1).trimEnd()}…` : one;
};

const nameSize = (s: string) => (s.length > 22 ? 48 : s.length > 15 ? 60 : s.length > 10 ? 70 : 82);

const EYE = "M12 5C6.5 5 2.7 9.6 1.5 12c1.2 2.4 5 7 10.5 7s9.3-4.6 10.5-7C21.3 9.6 17.5 5 12 5Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z";
const PEOPLE = "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7.5 0a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM9 13c-3.9 0-7 2-7 4.5V20h14v-2.5C16 15 12.9 13 9 13Zm7.5 0c-.6 0-1.2.1-1.7.2 1.4 1 2.2 2.4 2.2 4.3V20H22v-2.5c0-2.5-2.5-4.5-5.5-4.5Z";
const SHIELD = "M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z";

function Footer({ logoUri, path: p, right }: { logoUri: string; path: string; right?: React.ReactNode }) {
  return (
    <div style={{ position: "absolute", left: 72, right: 72, bottom: 46, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUri} width={40} height={40} alt="" />
        <span style={{ fontFamily: "Onest", fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.92)" }}>{p}</span>
      </div>
      {right}
    </div>
  );
}

function CrewChip({ crew, logoUri }: { crew: CrewBadge; logoUri: string | null }) {
  const rgb = hexToRgb(crew.color);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 16px 8px 8px", borderRadius: 999, background: `rgba(${rgb},0.16)`, border: `2px solid rgba(${rgb},0.55)`, marginBottom: 18, alignSelf: "flex-start" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoUri ?? svgUri(SHIELD, crew.color)} width={30} height={30} style={{ borderRadius: 8 }} alt="" />
      <span style={{ fontFamily: "Unbounded", fontWeight: 700, fontSize: 20, color: crew.color }}>{crew.tag}</span>
      <span style={{ fontFamily: "Onest", fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.88)" }}>{clip(crew.name, 28)}</span>
    </div>
  );
}

export type ProfileOg = {
  slug: string;
  name: string;
  description: string;
  avatar: string;
  background: string | null;
  backgroundIsVideo: boolean;
  accent: string;
  pageColor: string;
  badges: BadgeId[];
  views: number | null;
  crew: CrewBadge | null;
};

export async function profileImage(p: ProfileOg) {
  const [f, logoUri, avatar, bg, crewLogo] = await Promise.all([
    fonts(),
    logo(),
    image(p.avatar.replace(/\.(webp|gif)\?/, ".png?"), 300, 300),
    p.background && !p.backgroundIsVideo ? image(p.background, 1200, 630, "jpeg") : Promise.resolve(null),
    p.crew?.logoUrl ? image(p.crew.logoUrl, 64, 64) : Promise.resolve(null),
  ]);
  const rgb = hexToRgb(p.accent);
  const desc = clip(p.description, 120);

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", position: "relative", background: p.pageColor, color: "#fff" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {bg && <img src={bg} width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover" }} alt="" />}
        <div style={{ position: "absolute", inset: 0, display: "flex", background: bg ? "linear-gradient(90deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.66) 55%, rgba(0,0,0,0.45) 100%)" : `radial-gradient(70% 90% at 18% 40%, rgba(${rgb},0.38), rgba(0,0,0,0) 70%)` }} />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, display: "flex", background: p.accent }} />

        <div style={{ display: "flex", alignItems: "center", gap: 56, padding: "0 72px", height: 540, width: "100%" }}>
          <div style={{ display: "flex", flexShrink: 0, width: 252, height: 252, borderRadius: 999, padding: 6, background: p.accent, boxShadow: `0 0 70px rgba(${rgb},0.55)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {avatar ? <img src={avatar} width={240} height={240} style={{ borderRadius: 999 }} alt="" /> : <div style={{ display: "flex", width: 240, height: 240, borderRadius: 999, background: "#111" }} />}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
            {p.crew && <CrewChip crew={p.crew} logoUri={crewLogo} />}
            <div style={{ display: "flex", fontFamily: "Unbounded", fontWeight: 700, fontSize: nameSize(p.name), lineHeight: 1.05, letterSpacing: -2 }}>{clip(p.name, 32)}</div>
            {p.badges.length > 0 && (
              <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                {p.badges.slice(0, 7).map((b) => (
                  <div key={b} style={{ display: "flex", width: 46, height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={svgUri(BADGE_MAP[b].icon, BADGE_MAP[b].color)} width={28} height={28} alt="" />
                  </div>
                ))}
              </div>
            )}
            {desc && <div style={{ display: "flex", marginTop: 24, fontFamily: "Onest", fontWeight: 400, fontSize: 30, lineHeight: 1.35, color: "rgba(255,255,255,0.8)", maxWidth: 760 }}>{desc}</div>}
          </div>
        </div>

        <Footer
          logoUri={logoUri}
          path={`fedline.pl/${p.slug}`}
          right={
            p.views !== null ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "Onest", fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={svgUri(EYE, "rgba(255,255,255,0.75)")} width={30} height={30} alt="" />
                {p.views.toLocaleString("pl-PL")}
              </div>
            ) : undefined
          }
        />
      </div>
    ),
    { ...OG_SIZE, fonts: await f, headers: HEADERS },
  );
}

export async function crewImage(crew: CrewPublic, members: CrewMemberView[]) {
  const shown = members.slice(0, 7);
  const [f, logoUri, crewLogo, bg, ...avatars] = await Promise.all([
    fonts(),
    logo(),
    image(crew.logoUrl, 220, 220),
    image(crew.bannerUrl, 1200, 630, "jpeg"),
    ...shown.map((m) => image(m.avatar.replace(/\.(webp|gif)\?/, ".png?"), 96, 96)),
  ]);
  const rgb = hexToRgb(crew.color);
  const desc = clip(crew.description, 110);

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", position: "relative", background: "#000", color: "#fff" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {bg && <img src={bg} width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover" }} alt="" />}
        <div style={{ position: "absolute", inset: 0, display: "flex", background: bg ? "linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.7) 60%, rgba(0,0,0,0.5) 100%)" : `radial-gradient(80% 100% at 15% 30%, rgba(${rgb},0.4), rgba(0,0,0,0) 70%)` }} />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, display: "flex", background: crew.color }} />

        <div style={{ display: "flex", alignItems: "center", gap: 56, padding: "0 72px", height: 540, width: "100%" }}>
          <div style={{ display: "flex", flexShrink: 0, width: 232, height: 232, borderRadius: 48, padding: 6, background: crew.color, boxShadow: `0 0 70px rgba(${rgb},0.5)` }}>
            {crewLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={crewLogo} width={220} height={220} style={{ borderRadius: 42 }} alt="" />
            ) : (
              <div style={{ display: "flex", width: 220, height: 220, borderRadius: 42, background: "#0b0b0b", alignItems: "center", justifyContent: "center", fontFamily: "Unbounded", fontWeight: 700, fontSize: 64, color: crew.color }}>{crew.tag.slice(0, 3)}</div>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
            {crewLogo && <div style={{ display: "flex", alignSelf: "flex-start", padding: "6px 16px", borderRadius: 10, background: `rgba(${rgb},0.18)`, border: `2px solid rgba(${rgb},0.6)`, fontFamily: "Unbounded", fontWeight: 700, fontSize: 24, color: crew.color, marginBottom: 18 }}>{crew.tag}</div>}
            <div style={{ display: "flex", fontFamily: "Unbounded", fontWeight: 700, fontSize: nameSize(crew.name), lineHeight: 1.05, letterSpacing: -2 }}>{clip(crew.name, 32)}</div>
            {desc && <div style={{ display: "flex", marginTop: 22, fontFamily: "Onest", fontWeight: 400, fontSize: 28, lineHeight: 1.35, color: "rgba(255,255,255,0.8)", maxWidth: 760 }}>{desc}</div>}
            <div style={{ display: "flex", alignItems: "center", marginTop: 30 }}>
              {avatars.map((a, i) =>
                a ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={a} width={56} height={56} style={{ borderRadius: 999, border: "4px solid #000", marginLeft: i ? -14 : 0 }} alt="" />
                ) : (
                  <div key={i} style={{ display: "flex", width: 56, height: 56, borderRadius: 999, border: "4px solid #000", background: "#222", marginLeft: i ? -14 : 0 }} />
                ),
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 18, fontFamily: "Onest", fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.85)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={svgUri(PEOPLE, "rgba(255,255,255,0.85)")} width={30} height={30} alt="" />
                {members.length}
              </div>
            </div>
          </div>
        </div>

        <Footer logoUri={logoUri} path={`fedline.pl/e/${crew.slug}`} />
      </div>
    ),
    { ...OG_SIZE, fonts: await f, headers: HEADERS },
  );
}

/** Used when a page is missing or suspended: the plain FedLine card. */
export async function fallbackImage(p: string) {
  const [f, logoUri] = await Promise.all([fonts(), logo()]);
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, background: "radial-gradient(60% 60% at 50% 45%, rgba(255,35,64,0.3), #000 70%)", color: "#fff" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUri} width={150} height={150} alt="" />
        <div style={{ display: "flex", fontFamily: "Unbounded", fontWeight: 700, fontSize: 56 }}>FedLine</div>
        <div style={{ display: "flex", fontFamily: "Onest", fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.7)" }}>{p}</div>
      </div>
    ),
    { ...OG_SIZE, fonts: await f, headers: HEADERS },
  );
}
