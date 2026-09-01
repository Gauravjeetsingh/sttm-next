import { NextRequest } from 'next/server';
import { randomUUID } from 'crypto';

import {
  QUOTA_ENABLED,
  verifyUser,
  hashIp,
  consumeQuota,
  peekQuota,
  ensureSweep,
  type Identity,
  type QuotaResult,
} from '@/util/khalis-ai-quota';

// Same-origin proxy to the Khalis AI chat backend.
//
// The backend uses sameSite:strict cookies + a strict `Origin === WEB_ORIGIN`
// check and ships no CORS headers, so the browser can't call it cross-origin.
// Requests arrive here on this app's own origin (/api/khalis-ai/*) and are
// forwarded server-side with the Origin the backend expects; its cookies and
// the SSE stream pass straight through, so the chat session lives on this origin.
//
// This route is also the daily-question-limit enforcement point: `POST chat/turn`
// is gated before forwarding. It's a sound choke point precisely because the
// backend is unreachable except through here. See DAILY-QUESTION-LIMITS.md.

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BACKEND = process.env.KHALIS_AI_API || 'http://127.0.0.1:5173';
const BACKEND_ORIGIN = process.env.KHALIS_AI_ORIGIN || 'http://127.0.0.1:5173';

// Browser -> backend request headers worth forwarding.
const FORWARD_REQUEST_HEADERS = [
  'cookie',
  'content-type',
  'accept',
  'x-csrf-token',
  'idempotency-key',
  'last-event-id',
];

const DEVICE_COOKIE = 'kai_device';
const DEVICE_COOKIE_MAX_AGE = 365 * 24 * 60 * 60; // 1 year

function deviceCookie(id: string): string {
  return `${DEVICE_COOKIE}=${id}; Path=/; Max-Age=${DEVICE_COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax`;
}

function clientIp(request: NextRequest): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const real = request.headers.get('x-real-ip');
  if (real) return real.trim();
  return '0.0.0.0';
}

function setQuotaHeaders(headers: Headers, quota: QuotaResult): void {
  headers.set('x-quota-limit', String(quota.limit));
  headers.set('x-quota-remaining', String(quota.remaining));
  headers.set('x-quota-reset', String(Math.floor(quota.resetsAt / 1000)));
}

// Resolve who's asking: a verified user id (from the Bearer token), a device id
// (the httpOnly cookie, minted if absent), and a hashed IP. Shared by the turn
// gate and the read-only quota endpoint.
async function resolveIdentity(
  request: NextRequest,
): Promise<{ identity: Identity; newDeviceId: string | null }> {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length)
    : null;
  const userId = await verifyUser(token);

  let deviceId = request.cookies.get(DEVICE_COOKIE)?.value;
  let newDeviceId: string | null = null;
  if (!deviceId) {
    deviceId = randomUUID();
    newDeviceId = deviceId;
  }
  const ipHash = hashIp(clientIp(request));
  return {
    identity: { userId: userId ?? undefined, deviceId, ipHash },
    newDeviceId,
  };
}

async function proxy(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const pathStr = path.join('/');
  const target = `${BACKEND}/api/khalis-ai/v1/${pathStr}${request.nextUrl.search}`;

  // --- read-only quota (for the UI's "N of M left today") — handled here, not
  // forwarded to the backend ---
  if (QUOTA_ENABLED && request.method === 'GET' && pathStr === 'quota') {
    ensureSweep();
    const { identity, newDeviceId: nd } = await resolveIdentity(request);
    const q = peekQuota(identity);
    const headers = new Headers({
      'content-type': 'application/json',
      'cache-control': 'no-store',
    });
    setQuotaHeaders(headers, q);
    if (nd) headers.append('set-cookie', deviceCookie(nd));
    return new Response(
      JSON.stringify({ limit: q.limit, remaining: q.remaining, resetsAt: q.resetsAt }),
      { status: 200, headers },
    );
  }

  // --- daily question limit for POST /chat/turn ---
  // Peek before forwarding to reject when already over the limit; the turn is
  // only *counted* if the backend actually serves it (2xx) — see below. So a
  // rejected/retried turn (bad session, backend error, the client's 401 retry)
  // never burns quota AND can't be replayed for a free question, since a
  // successful turn always increments.
  const isTurn = request.method === 'POST' && pathStr === 'chat/turn';
  let identity: Identity | null = null;
  let quota: QuotaResult | null = null;
  let newDeviceId: string | null = null;

  if (QUOTA_ENABLED && isTurn) {
    ensureSweep();
    const resolved = await resolveIdentity(request);
    identity = resolved.identity;
    newDeviceId = resolved.newDeviceId;
    const check = peekQuota(identity);

    if (!check.allowed) {
      const retryAfter = Math.max(
        1,
        Math.ceil((check.resetsAt - Date.now()) / 1000),
      );
      const headers = new Headers({
        'content-type': 'application/json',
        'retry-after': String(retryAfter),
        'cache-control': 'no-store',
        // Distinguishes our daily-limit 429 from the backend's burst-limit 429.
        'x-quota-exceeded': 'daily',
      });
      setQuotaHeaders(headers, check);
      if (newDeviceId) headers.append('set-cookie', deviceCookie(newDeviceId));
      return new Response(
        JSON.stringify({
          error: 'daily_question_limit',
          limit: check.limit,
          resetsAt: check.resetsAt,
        }),
        { status: 429, headers },
      );
    }
  }

  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  // Satisfy the backend's `Origin === WEB_ORIGIN` allowlist.
  headers.set('origin', BACKEND_ORIGIN);

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.text() : undefined,
      redirect: 'manual',
    });
  } catch {
    // Nothing was counted (we count on success), so there's nothing to refund.
    return new Response(JSON.stringify({ error: 'khalis_ai_unreachable' }), {
      status: 502,
      headers: { 'content-type': 'application/json' },
    });
  }

  // Count the turn only if the backend actually served it (2xx). A 4xx/5xx
  // (expired session, bad CSRF, server error, the client's 401 retry) is not
  // counted, so a rejected turn neither burns quota nor can be replayed to
  // bypass the limit — a successful turn always increments.
  if (QUOTA_ENABLED && isTurn && identity) {
    const served = upstream.status >= 200 && upstream.status < 300;
    quota = served ? consumeQuota(identity) : peekQuota(identity);
  }

  const responseHeaders = new Headers();
  const contentType = upstream.headers.get('content-type');
  if (contentType) responseHeaders.set('content-type', contentType);
  const cacheControl = upstream.headers.get('cache-control');
  if (cacheControl) responseHeaders.set('cache-control', cacheControl);
  // Re-issue the backend's cookies on this origin so the session lives here.
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie);
  }
  if (quota) setQuotaHeaders(responseHeaders, quota);
  if (newDeviceId) responseHeaders.append('set-cookie', deviceCookie(newDeviceId));

  // Stream the body straight through — this is what keeps /chat/turn's SSE live.
  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;
