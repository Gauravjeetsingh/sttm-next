// Daily question limits for Khalis AI — enforced server-side in the Next API
// route (app/api/khalis-ai/[...path]/route.ts). See DAILY-QUESTION-LIMITS.md.
//
// Storage is an in-process Map. Prod runs as a single, long-lived instance, so
// this is a correct shared store — no Redis/KV/DB. Node is single-threaded, so
// `consumeQuota` reads-checks-increments in one synchronous pass with no locks.
// Counts reset on restart (accepted: a soft limit, only ever more lenient). If
// prod ever becomes multi-instance, swap only this module's store for a shared
// one (Postgres) — the route/client contracts don't change.

import { createHmac, randomUUID } from 'crypto';

// ---- config (env, tunable without a redeploy) ----
const bool = (v: string | undefined, d: boolean): boolean =>
  v === undefined ? d : v !== 'false';
const num = (v: string | undefined, d: number): number => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};

export const QUOTA_ENABLED = bool(process.env.KHALIS_AI_QUOTA_ENABLED, true);
const LIMIT_USER = num(process.env.QUESTIONS_PER_DAY_USER, 5);
const LIMIT_ANON = num(process.env.QUESTIONS_PER_DAY_ANON, 1);
const LIMIT_IP_CAP = num(process.env.QUESTIONS_PER_DAY_ANON_IP_CAP, 10);
const TZ = process.env.QUESTION_QUOTA_TZ || 'America/New_York';
const IP_HASH_SECRET =
  process.env.QUOTA_IP_HASH_SECRET || 'khalis-ai-quota-dev-secret';
const SP_API = process.env.SP_API;

// ---- in-process store ----
interface Entry {
  count: number;
  resetsAt: number; // epoch ms
}
const store = new Map<string, Entry>();

// token -> verified userId (or null), cached briefly so we don't hit the auth
// service on every turn.
const userCache = new Map<string, { userId: string | null; expires: number }>();
const USER_CACHE_TTL_MS = 5 * 60 * 1000;

// ---- day boundary in the configured timezone ----
// Returns the YYYYMMDD stamp for "today" in TZ and the epoch ms of the next
// local midnight (used for the reset header + entry expiry).
function dayInfo(now = new Date()): { day: string; resetsAt: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  const day = `${get('year')}${get('month')}${get('day')}`;
  const h = Number(get('hour')) % 24;
  const m = Number(get('minute'));
  const s = Number(get('second'));
  const secondsIntoDay = h * 3600 + m * 60 + s;
  const resetsAt = now.getTime() + (86400 - secondsIntoDay) * 1000;
  return { day, resetsAt };
}

// ---- identity helpers ----
export function hashIp(ip: string): string {
  return createHmac('sha256', IP_HASH_SECRET)
    .update(ip)
    .digest('base64url')
    .slice(0, 24);
}

// Hash the stable user identifier so the quota key (and logs) never hold PII like
// an email. Stable per user, so the daily count survives a logout/login.
function hashUser(id: string): string {
  return createHmac('sha256', IP_HASH_SECRET)
    .update(`user:${id}`)
    .digest('base64url')
    .slice(0, 24);
}

export function newDeviceId(): string {
  return randomUUID();
}

// Verify a Bearer token against the auth service and return a stable user id, or
// null if absent/invalid. Result cached for USER_CACHE_TTL_MS. An unverified
// token is treated as anonymous — never trust the client's claim of being logged
// in.
export async function verifyUser(token: string | null): Promise<string | null> {
  if (!token) return null;
  const cached = userCache.get(token);
  if (cached && cached.expires > Date.now()) return cached.userId;

  let userId: string | null = null;
  try {
    const res = await fetch(`${SP_API}/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
    });
    if (res.ok) {
      const data: unknown = await res.json();
      const stable = extractUserId(data);
      userId = stable ? hashUser(stable) : null;
    }
  } catch {
    userId = null;
  }
  userCache.set(token, { userId, expires: Date.now() + USER_CACHE_TTL_MS });
  return userId;
}

function extractUserId(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const o = data as Record<string, unknown>;
  const user = (o.user as Record<string, unknown> | undefined) ?? o;
  // Must be STABLE across logins so the daily count survives a logout/login. The
  // SSO `nameID` is often transient (a fresh random id each login, e.g.
  // "_7559aeaa…"), so it's the last resort — prefer `id` / `email`, which are
  // stable per user.
  const raw =
    user.id ??
    user.email ??
    user._id ??
    user.userId ??
    user.uuid ??
    user.nameID;
  const id = raw == null ? '' : String(raw);
  return id.length > 0 ? id : null;
}

// ---- counter ----
export interface Identity {
  userId?: string;
  deviceId: string;
  ipHash: string;
}

export interface QuotaResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetsAt: number; // epoch ms
  keys: string[]; // keys touched, for refund on backend failure
}

function peek(key: string): number {
  const e = store.get(key);
  if (!e || e.resetsAt <= Date.now()) return 0;
  return e.count;
}

function bump(key: string, resetsAt: number): number {
  const e = store.get(key);
  if (!e || e.resetsAt <= Date.now()) {
    store.set(key, { count: 1, resetsAt });
    return 1;
  }
  e.count += 1;
  return e.count;
}

// Atomically (single-threaded) check-and-increment for the caller's identity.
// Logged-in → one per-user key at LIMIT_USER. Anonymous → a per-device key at
// LIMIT_ANON AND a per-IP ceiling at LIMIT_IP_CAP; both must be under limit.
export function consumeQuota(id: Identity): QuotaResult {
  const { day, resetsAt } = dayInfo();

  if (id.userId) {
    const userKey = `quota:q:user:${id.userId}:${day}`;
    const deviceKey = `quota:q:device:${id.deviceId}:${day}`;
    if (peek(userKey) >= LIMIT_USER) {
      return {
        allowed: false,
        limit: LIMIT_USER,
        remaining: 0,
        resetsAt,
        keys: [userKey, deviceKey],
      };
    }
    const count = bump(userKey, resetsAt);
    // Also spend the device's anonymous allowance, so logging out can't grant a
    // fresh anonymous question after you've already asked while logged in.
    bump(deviceKey, resetsAt);
    return {
      allowed: true,
      limit: LIMIT_USER,
      remaining: Math.max(0, LIMIT_USER - count),
      resetsAt,
      keys: [userKey, deviceKey],
    };
  }

  const deviceKey = `quota:q:device:${id.deviceId}:${day}`;
  const ipKey = `quota:q:ip:${id.ipHash}:${day}`;
  if (peek(deviceKey) >= LIMIT_ANON || peek(ipKey) >= LIMIT_IP_CAP) {
    return {
      allowed: false,
      limit: LIMIT_ANON,
      remaining: 0,
      resetsAt,
      keys: [deviceKey, ipKey],
    };
  }
  const deviceCount = bump(deviceKey, resetsAt);
  bump(ipKey, resetsAt);
  return {
    allowed: true,
    limit: LIMIT_ANON,
    remaining: Math.max(0, LIMIT_ANON - deviceCount),
    resetsAt,
    keys: [deviceKey, ipKey],
  };
}

// Read-only view of the caller's remaining quota — no increment. Backs the
// GET /quota endpoint so the UI can show "N of M left" before the first turn.
export function peekQuota(id: Identity): QuotaResult {
  const { day, resetsAt } = dayInfo();

  if (id.userId) {
    const key = `quota:q:user:${id.userId}:${day}`;
    const used = peek(key);
    return {
      allowed: used < LIMIT_USER,
      limit: LIMIT_USER,
      remaining: Math.max(0, LIMIT_USER - used),
      resetsAt,
      keys: [key],
    };
  }

  const deviceKey = `quota:q:device:${id.deviceId}:${day}`;
  const ipKey = `quota:q:ip:${id.ipHash}:${day}`;
  const deviceUsed = peek(deviceKey);
  const ipUsed = peek(ipKey);
  return {
    allowed: deviceUsed < LIMIT_ANON && ipUsed < LIMIT_IP_CAP,
    limit: LIMIT_ANON,
    remaining: Math.max(0, LIMIT_ANON - deviceUsed),
    resetsAt,
    keys: [deviceKey, ipKey],
  };
}

// ---- cleanup sweep (keeps the Map tiny) ----
let sweepStarted = false;
export function ensureSweep(): void {
  if (sweepStarted) return;
  sweepStarted = true;
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, e] of store) if (e.resetsAt <= now) store.delete(k);
    for (const [k, e] of userCache) if (e.expires <= now) userCache.delete(k);
  }, 60 * 60 * 1000);
  // Don't keep the process alive just for the sweep.
  (timer as unknown as { unref?: () => void }).unref?.();
}
