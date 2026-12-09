import "server-only";
import dns from "node:dns/promises";
import net from "node:net";
import dgram from "node:dgram";
import { GAMES, cleanAddress, type GameId, type GameStatus } from "./games";

/**
 * Reads the live player count of a game server.
 *
 * The address comes from users, so every connection is checked first: only public IP
 * addresses are contacted (no localhost, LAN, cloud metadata…), we connect to the IP we
 * checked (not the name again), redirects are not followed and every step has a timeout.
 */

type Target = { host: string; port: number };
type Resolved = Target & { ip: string };

const TIMEOUT = 3500;
const UA = "Mozilla/5.0 (compatible; FedLineBot/1.0; +https://fedline.pl)";

// ------------------------------------------------------------ address checks

const blocked = new net.BlockList();
for (const [ip, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(ip, bits, "ipv4");
for (const [ip, bits] of [
  ["::", 128], ["::1", 128], ["::ffff:0:0", 96], ["64:ff9b::", 96], ["100::", 64], ["2001:db8::", 32],
  ["fc00::", 7], ["fe80::", 10], ["ff00::", 8],
] as const) blocked.addSubnet(ip, bits, "ipv6");

/** Local testing only: lets the mock servers on 127.0.0.1 through. Never set this in production. */
const allowPrivate = () => process.env.GAME_QUERY_ALLOW_PRIVATE === "1" && process.env.VERCEL !== "1";

export function isPublicIp(ip: string) {
  const v = net.isIP(ip);
  if (!v) return false;
  if (allowPrivate()) return true;
  return !blocked.check(ip, v === 4 ? "ipv4" : "ipv6");
}

const HOST_RE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/i;

export function parseTarget(raw: string, defaultPort: number): Target | null {
  const a = cleanAddress(raw);
  if (!a || a.length > 100 || /[\s/@?#]/.test(a)) return null;
  let host = a;
  let port = defaultPort;
  const v6 = a.match(/^\[([0-9a-f:.]+)\](?::(\d{1,5}))?$/i);
  if (v6) {
    host = v6[1];
    if (v6[2]) port = Number(v6[2]);
  } else if (net.isIP(a) === 6) {
    host = a;
  } else {
    const m = a.match(/^([^:]+)(?::(\d{1,5}))?$/);
    if (!m) return null;
    host = m[1].toLowerCase();
    if (m[2]) port = Number(m[2]);
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  if (!net.isIP(host) && !(HOST_RE.test(host) || (allowPrivate() && host === "localhost"))) return null;
  return { host, port };
}

class Blocked extends Error {}

async function resolve(t: Target): Promise<Resolved> {
  if (net.isIP(t.host)) {
    if (!isPublicIp(t.host)) throw new Blocked();
    return { ...t, ip: t.host };
  }
  const list = await withTimeout(dns.lookup(t.host, { all: true, verbatim: false }), 2500);
  if (!list.length) throw new Error("dns");
  // if any address is private the name is not trusted at all (rebinding tricks)
  if (list.some((r) => !isPublicIp(r.address))) throw new Blocked();
  const v4 = list.find((r) => r.family === 4) ?? list[0];
  return { ...t, ip: v4.address };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((res, rej) => {
    const id = setTimeout(() => rej(new Error("timeout")), ms);
    p.then(
      (v) => (clearTimeout(id), res(v)),
      (e) => (clearTimeout(id), rej(e)),
    );
  });
}

const hostOf = (ip: string) => (net.isIP(ip) === 6 ? `[${ip}]` : ip);

async function getJson(url: string, headers: Record<string, string> = {}, maxBytes = 2_000_000): Promise<unknown> {
  const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json", ...headers }, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT), cache: "no-store" });
  if (!r.ok) throw new Error(`http ${r.status}`);
  const len = Number(r.headers.get("content-length") || 0);
  if (len > maxBytes) throw new Error("too big");
  const buf = await r.arrayBuffer();
  if (buf.byteLength > maxBytes) throw new Error("too big");
  return JSON.parse(new TextDecoder().decode(buf));
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && /^\d+$/.test(v) ? Number(v) : null);

function cleanName(v: unknown) {
  if (typeof v !== "string") return null;
  const s = v
    .replace(/\^[0-9]/g, "") // FiveM colours
    .replace(/~[a-z]~/gi, "")
    .replace(/§[0-9a-fk-or]/gi, "") // Minecraft colours
    .replace(/[\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return s ? s.slice(0, 60) : null;
}

// ------------------------------------------------------------ FiveM / RedM

const CFX_CODE = /^(?:(?:https?:\/\/)?cfx\.re\/join\/)?([a-z0-9]{4,8})$/i;

function fromCfxData(d: Record<string, unknown> | undefined): GameStatus | null {
  if (!d) return null;
  const vars = (d.vars ?? {}) as Record<string, unknown>;
  const players = num(d.clients) ?? (Array.isArray(d.players) ? d.players.length : null);
  const max = num(d.sv_maxclients) ?? num(d.svMaxclients) ?? num(vars.sv_maxClients);
  if (players === null) return null;
  return { ok: true, online: true, players, max: max ?? 0, hostname: cleanName(vars.sv_projectName) ?? cleanName(d.hostname) };
}

async function cfxDirect(t: Target): Promise<GameStatus> {
  const r = await resolve(t);
  const base = `http://${hostOf(r.ip)}:${r.port}`;
  try {
    const d = (await getJson(`${base}/dynamic.json`)) as Record<string, unknown>;
    const s = fromCfxData(d);
    if (s) return s;
  } catch {}
  // some servers hide dynamic.json; players.json + info.json still work
  const [players, info] = await Promise.all([
    getJson(`${base}/players.json`).catch(() => null),
    getJson(`${base}/info.json`).catch(() => null),
  ]);
  if (!Array.isArray(players) && !info) return { ok: true, online: false };
  const vars = ((info as Record<string, unknown> | null)?.vars ?? {}) as Record<string, unknown>;
  return {
    ok: true,
    online: true,
    players: Array.isArray(players) ? players.length : 0,
    max: num(vars.sv_maxClients) ?? 0,
    hostname: cleanName(vars.sv_projectName) ?? cleanName(vars.sv_hostname),
  };
}

async function queryCfx(address: string): Promise<GameStatus> {
  const code = cleanAddress(address).match(CFX_CODE)?.[1];
  if (code && !/^\d+$/.test(code) && !code.includes(".")) {
    // 1) the public server list
    try {
      const j = (await getJson(`https://servers-frontend.fivem.net/api/servers/single/${code.toLowerCase()}`)) as { Data?: Record<string, unknown> };
      const s = fromCfxData(j.Data);
      if (s) return s;
    } catch {}
    // 2) the join link tells us the real address
    try {
      const r = await fetch(`https://cfx.re/join/${code.toLowerCase()}`, { headers: { "User-Agent": UA }, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT) });
      const real = r.headers.get("x-citizenfx-url");
      const t = real ? parseTarget(real, 30120) : null;
      if (t) return await cfxDirect(t);
    } catch (e) {
      if (e instanceof Blocked) throw e;
    }
    return { ok: true, online: false };
  }
  const t = parseTarget(address, 30120);
  if (!t) return { ok: false, reason: "address" };
  return cfxDirect(t);
}

// ------------------------------------------------------------ Minecraft (Java server list ping)

function varInt(n: number) {
  const out: number[] = [];
  let v = n >>> 0;
  do {
    let b = v & 0x7f;
    v >>>= 7;
    if (v) b |= 0x80;
    out.push(b);
  } while (v);
  return Buffer.from(out);
}

function readVarInt(buf: Buffer, off: number): [number, number] | null {
  let val = 0;
  for (let i = 0; i < 5; i++) {
    if (off + i >= buf.length) return null;
    const b = buf[off + i];
    val |= (b & 0x7f) << (7 * i);
    if (!(b & 0x80)) return [val, i + 1];
  }
  throw new Error("varint");
}

function packet(id: number, ...parts: Buffer[]) {
  const body = Buffer.concat([varInt(id), ...parts]);
  return Buffer.concat([varInt(body.length), body]);
}

function slp(ip: string, port: number, hostForHandshake: string): Promise<Record<string, unknown>> {
  return new Promise((res, rej) => {
    const sock = net.connect({ host: ip, port });
    let buf = Buffer.alloc(0);
    const done = (e: Error | null, v?: Record<string, unknown>) => {
      sock.destroy();
      if (e) rej(e);
      else res(v!);
    };
    sock.setTimeout(TIMEOUT, () => done(new Error("timeout")));
    sock.on("error", (e) => done(e));
    sock.on("connect", () => {
      const host = Buffer.from(hostForHandshake, "utf8");
      const portBuf = Buffer.alloc(2);
      portBuf.writeUInt16BE(port);
      sock.write(packet(0x00, varInt(-1), varInt(host.length), host, portBuf, varInt(1)));
      sock.write(packet(0x00));
    });
    sock.on("data", (chunk: Buffer) => {
      buf = Buffer.concat([buf, chunk]);
      if (buf.length > 512 * 1024) return done(new Error("too big"));
      try {
        const len = readVarInt(buf, 0);
        if (!len || buf.length < len[1] + len[0]) return;
        let off = len[1];
        const id = readVarInt(buf, off);
        if (!id || id[0] !== 0) return done(new Error("packet"));
        off += id[1];
        const sl = readVarInt(buf, off);
        if (!sl) return;
        off += sl[1];
        done(null, JSON.parse(buf.subarray(off, off + sl[0]).toString("utf8")));
      } catch (e) {
        done(e as Error);
      }
    });
  });
}

function chatText(v: unknown): string {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(chatText).join("");
  if (v && typeof v === "object") {
    const o = v as { text?: unknown; extra?: unknown; translate?: unknown };
    return (typeof o.text === "string" ? o.text : typeof o.translate === "string" ? o.translate : "") + (o.extra ? chatText(o.extra) : "");
  }
  return "";
}

async function queryMinecraft(address: string): Promise<GameStatus> {
  const t = parseTarget(address, 25565);
  if (!t) return { ok: false, reason: "address" };
  let target: Target = t;
  const explicitPort = /:\d+$/.test(cleanAddress(address)) && !cleanAddress(address).endsWith("]");
  if (!net.isIP(t.host) && !explicitPort) {
    try {
      const srv = await withTimeout(dns.resolveSrv(`_minecraft._tcp.${t.host}`), 2000);
      if (srv[0] && HOST_RE.test(srv[0].name)) target = { host: srv[0].name.toLowerCase(), port: srv[0].port };
    } catch {}
  }
  const r = await resolve(target);
  try {
    const j = await slp(r.ip, r.port, t.host);
    const p = (j.players ?? {}) as Record<string, unknown>;
    const motd = cleanName(chatText(j.description).split("\n")[0]);
    return { ok: true, online: true, players: num(p.online) ?? 0, max: num(p.max) ?? 0, hostname: motd };
  } catch {
    // second opinion from a public status service (another network may get through)
    try {
      const j = (await getJson(`https://api.mcsrvstat.us/3/${encodeURIComponent(`${t.host}${explicitPort ? `:${t.port}` : ""}`)}`)) as {
        online?: boolean;
        players?: { online?: number; max?: number };
        motd?: { clean?: string[] };
      };
      if (j.online) return { ok: true, online: true, players: j.players?.online ?? 0, max: j.players?.max ?? 0, hostname: cleanName(j.motd?.clean?.[0]) };
    } catch {}
    return { ok: true, online: false };
  }
}

// ------------------------------------------------------------ Source engine (A2S_INFO over UDP)

const A2S = Buffer.concat([Buffer.from([0xff, 0xff, 0xff, 0xff, 0x54]), Buffer.from("Source Engine Query\0", "latin1")]);

function a2s(ip: string, port: number): Promise<{ name: string; players: number; max: number; bots: number }> {
  return new Promise((res, rej) => {
    const sock = dgram.createSocket(net.isIP(ip) === 6 ? "udp6" : "udp4");
    const timer = setTimeout(() => done(new Error("timeout")), TIMEOUT);
    let finished = false;
    const done = (e: Error | null, v?: { name: string; players: number; max: number; bots: number }) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try {
        sock.close();
      } catch {}
      if (e) rej(e);
      else res(v!);
    };
    sock.on("error", (e) => done(e));
    sock.on("message", (msg) => {
      try {
        if (msg.length < 5 || msg.readInt32LE(0) !== -1) return done(new Error("packet"));
        const type = msg[4];
        if (type === 0x41 && msg.length >= 9) {
          // challenge: send the query again with it
          sock.send(Buffer.concat([A2S, msg.subarray(5, 9)]), port, ip);
          return;
        }
        if (type !== 0x49) return done(new Error("packet"));
        let off = 6; // header + protocol byte
        const str = () => {
          const end = msg.indexOf(0, off);
          if (end < 0) throw new Error("packet");
          const s = msg.subarray(off, end).toString("utf8");
          off = end + 1;
          return s;
        };
        const name = str();
        str(); // map
        str(); // folder
        str(); // game
        off += 2; // app id
        const players = msg[off];
        const max = msg[off + 1];
        const bots = msg[off + 2] ?? 0;
        done(null, { name, players, max, bots });
      } catch (e) {
        done(e as Error);
      }
    });
    sock.send(A2S, port, ip, (e) => e && done(e));
  });
}

async function querySource(address: string, defaultPort: number): Promise<GameStatus> {
  const t = parseTarget(address, defaultPort);
  if (!t) return { ok: false, reason: "address" };
  const r = await resolve(t);
  try {
    const info = await a2s(r.ip, r.port);
    return { ok: true, online: true, players: Math.max(0, info.players - info.bots), max: info.max, hostname: cleanName(info.name) };
  } catch {
    return { ok: true, online: false };
  }
}

// ------------------------------------------------------------ public API with a small cache

type Cached = { at: number; v: GameStatus };
const g = globalThis as unknown as { __flGameCache?: Map<string, Cached>; __flGameInflight?: Map<string, Promise<GameStatus>> };
const cache = (g.__flGameCache ??= new Map());
const inflight = (g.__flGameInflight ??= new Map());

export async function queryGame(game: GameId, address: string): Promise<GameStatus> {
  const def = GAMES[game];
  if (!def || !address.trim()) return { ok: false, reason: "address" };
  const key = `${game}|${cleanAddress(address).toLowerCase()}`;
  const hit = cache.get(key);
  const ttl = hit?.v.ok && hit.v.online ? 45_000 : 25_000;
  if (hit && Date.now() - hit.at < ttl) return hit.v;
  const running = inflight.get(key);
  if (running) return running;

  const p = (async (): Promise<GameStatus> => {
    try {
      if (def.query === "cfx") return await queryCfx(address);
      if (def.query === "minecraft") return await queryMinecraft(address);
      return await querySource(address, def.defaultPort);
    } catch (e) {
      if (e instanceof Blocked) return { ok: false, reason: "blocked" };
      return { ok: true, online: false };
    }
  })();
  inflight.set(key, p);
  try {
    const v = await p;
    if (cache.size > 1000) cache.clear();
    cache.set(key, { at: Date.now(), v });
    return v;
  } finally {
    inflight.delete(key);
  }
}
