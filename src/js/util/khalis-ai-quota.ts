// Server-side helper (used by the AI proxy routes) that enforces the daily
// question quota via the khalis-user-store `/quota` endpoints. The count is
// stored in that service's DB and is SHARED across both AI backends (new and
// legacy) — one question is one question regardless of which AI served it.
//
// Identity: a logged-in caller forwards their Bearer token (the user-store keys
// on the stable user id). An anonymous caller is keyed on an httpOnly device
// cookie + hashed IP, sent with the shared internal secret so only this proxy
// can spend anonymous quota. See DAILY-QUESTION-LIMITS.md.

import { createHmac, randomUUID } from 'crypto';
import type { NextRequest } from 'next/server';

const USER_STORE = (
  process.env.KHALIS_USER_STORE_API || 'http://localhost:3500'
).replace(/\/+$/, '');
const INTERNAL_SECRET = process.env.QUOTA_INTERNAL_SECRET || '';
const IP_HASH_SECRET =
  process.env.QUOTA_IP_HASH_SECRET || 'khalis-ai-quota-dev-secret';

export const QUOTA_ENABLED = process.env.KHALIS_AI_QUOTA_ENABLED !== 'false';

export const DEVICE_COOKIE = 'kai_device';
const DEVICE_COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year

export interface QuotaResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetsAt: number; // epoch ms
}

export function deviceCookie(id: string): string {
  return `${DEVICE_COOKIE}=${id}; Path=/; Max-Age=${DEVICE_COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax`;
}

function clientIp(request: NextRequest): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return request.headers.get('x-real-ip')?.trim() || '0.0.0.0';
}

function hashIp(ip: string): string {
  return createHmac('sha256', IP_HASH_SECRET)
    .update(ip)
    .digest('base64url')
    .slice(0, 24);
}

export interface Identity {
  authHeader: string | null;
  deviceId: string;
  ipHash: string;
  newDeviceId: string | null;
}

// Resolve the caller's quota identity ONCE per request. The route reuses the
// same Identity for the peek, the consume, and the device cookie — so an
// anonymous first turn (which has no device cookie yet) doesn't mint a different
// random device id for the peek vs the consume, which would leave the cookie's
// device permanently uncounted.
export function resolveIdentity(request: NextRequest): Identity {
  const authHeader = request.headers.get('authorization');
  let deviceId = request.cookies.get(DEVICE_COOKIE)?.value;
  let newDeviceId: string | null = null;
  if (!deviceId) {
    deviceId = randomUUID();
    newDeviceId = deviceId;
  }
  return {
    authHeader,
    deviceId,
    ipHash: hashIp(clientIp(request)),
    newDeviceId,
  };
}

function toResult(data: unknown): QuotaResult | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as {
    allowed?: boolean;
    limit?: number;
    remaining?: number;
    resetsAt?: string;
  };
  if (typeof d.allowed !== 'boolean') return null;
  return {
    allowed: d.allowed,
    limit: Number(d.limit ?? 0),
    remaining: Number(d.remaining ?? 0),
    resetsAt: d.resetsAt ? new Date(d.resetsAt).getTime() : Date.now(),
  };
}

async function callUserStore(
  identity: Identity,
  action: 'peek' | 'consume',
): Promise<QuotaResult | null> {
  const { authHeader, deviceId, ipHash } = identity;
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (authHeader) headers.authorization = authHeader;
  else headers['x-internal-secret'] = INTERNAL_SECRET;

  try {
    let res: Response;
    if (action === 'peek') {
      const qs = authHeader
        ? ''
        : `?deviceId=${encodeURIComponent(deviceId)}&ipHash=${encodeURIComponent(ipHash)}`;
      res = await fetch(`${USER_STORE}/quota${qs}`, { headers });
    } else {
      res = await fetch(`${USER_STORE}/quota/consume`, {
        method: 'POST',
        headers,
        body: JSON.stringify(authHeader ? {} : { deviceId, ipHash }),
      });
    }
    if (!res.ok) return null;
    return toResult(await res.json());
  } catch {
    // Fail open: if the quota service is unreachable, don't block the user.
    return null;
  }
}

/** Read the caller's remaining quota without consuming. */
export function peekQuota(identity: Identity): Promise<QuotaResult | null> {
  return callUserStore(identity, 'peek');
}

/** Consume one question (call once a turn has actually been served). */
export function consumeQuota(identity: Identity): Promise<QuotaResult | null> {
  return callUserStore(identity, 'consume');
}

export function setQuotaHeaders(headers: Headers, quota: QuotaResult): void {
  headers.set('x-quota-limit', String(quota.limit));
  headers.set('x-quota-remaining', String(quota.remaining));
  headers.set('x-quota-reset', String(Math.floor(quota.resetsAt / 1000)));
}

// The 429 both AI proxies return when the daily limit is hit. `x-quota-exceeded`
// distinguishes it from a backend's own burst-limit 429.
export function rateLimitedResponse(
  quota: QuotaResult,
  newDeviceId: string | null,
): Response {
  const retryAfter = Math.max(1, Math.ceil((quota.resetsAt - Date.now()) / 1000));
  const headers = new Headers({
    'content-type': 'application/json',
    'retry-after': String(retryAfter),
    'cache-control': 'no-store',
    'x-quota-exceeded': 'daily',
  });
  setQuotaHeaders(headers, quota);
  if (newDeviceId) headers.append('set-cookie', deviceCookie(newDeviceId));
  return new Response(
    JSON.stringify({
      error: 'daily_question_limit',
      limit: quota.limit,
      resetsAt: quota.resetsAt,
    }),
    { status: 429, headers },
  );
}
