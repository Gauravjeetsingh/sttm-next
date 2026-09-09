import { NextRequest } from 'next/server';

import {
  QUOTA_ENABLED,
  resolveIdentity,
  peekQuota,
  consumeQuota,
  setQuotaHeaders,
  deviceCookie,
  rateLimitedResponse,
  quotaUnavailableResponse,
  type QuotaResult,
} from '@/util/khalis-ai-quota';

// Same-origin proxy to the (new) Khalis AI chat backend.
//
// The backend uses sameSite:strict cookies + a strict `Origin === WEB_ORIGIN`
// check and ships no CORS headers, so the browser can't call it cross-origin.
// This route is also the daily-question-limit enforcement point for the new AI:
// `POST chat/turn` is gated against the shared quota in khalis-user-store (the
// same quota the legacy AI uses). See DAILY-QUESTION-LIMITS.md.

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BACKEND = process.env.KHALIS_AI_API || 'http://127.0.0.1:5173';
const BACKEND_ORIGIN = process.env.KHALIS_AI_ORIGIN || 'http://127.0.0.1:5173';

const FORWARD_REQUEST_HEADERS = [
  'cookie',
  'content-type',
  'accept',
  'x-csrf-token',
  'idempotency-key',
  'last-event-id',
];

async function proxy(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const pathStr = path.join('/');
  const target = `${BACKEND}/api/khalis-ai/v1/${pathStr}${request.nextUrl.search}`;

  // Read-only quota for the UI's "N left today" hint — handled here, not forwarded.
  if (QUOTA_ENABLED && request.method === 'GET' && pathStr === 'quota') {
    const identity = resolveIdentity(request);
    const quota = await peekQuota(identity);
    const headers = new Headers({
      'content-type': 'application/json',
      'cache-control': 'no-store',
    });
    if (quota) setQuotaHeaders(headers, quota);
    if (identity.newDeviceId) headers.append('set-cookie', deviceCookie(identity.newDeviceId));
    const body = quota
      ? { limit: quota.limit, remaining: quota.remaining, resetsAt: quota.resetsAt }
      : {};
    return new Response(JSON.stringify(body), { status: 200, headers });
  }

  // Daily limit: peek before forwarding, then consume synchronously once the
  // backend has served the turn (below). Resolving the identity once (shared by
  // peek, consume and the device cookie) keeps an anonymous first turn from
  // minting a different random device for peek vs consume.
  const isTurn = request.method === 'POST' && pathStr === 'chat/turn';
  const identity = QUOTA_ENABLED && isTurn ? resolveIdentity(request) : null;
  let quotaSnapshot: QuotaResult | null = null;

  if (identity) {
    const quota = await peekQuota(identity);
    // Fail CLOSED: if the store couldn't give us a definitive answer (wrong
    // secret, wrong URL, store down, bad response), don't serve the turn. A
    // misconfig then surfaces loudly as "the AI stopped working" — which gets
    // reported and fixed — instead of silently serving unlimited, unbilled
    // turns. The only way to run without the quota is the explicit, on-purpose
    // KHALIS_AI_QUOTA_ENABLED=false switch (which skips this block entirely).
    if (!quota) {
      // eslint-disable-next-line no-console
      console.error(
        '[khalis-ai] quota unavailable — blocking turn (fail closed). ' +
          'Check KHALIS_USER_STORE_API + QUOTA_INTERNAL_SECRET on this app and the store.',
      );
      return quotaUnavailableResponse(identity.newDeviceId);
    }
    quotaSnapshot = quota;
    if (!quota.allowed) return rateLimitedResponse(quota, identity.newDeviceId);
  }

  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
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
    return new Response(JSON.stringify({ error: 'khalis_ai_unreachable' }), {
      status: 502,
      headers: { 'content-type': 'application/json' },
    });
  }

  // Count the question once the backend has served the turn (2xx). This is
  // synchronous — awaited before the streamed response is returned — so it can't
  // be dropped the way a post-response, stream-flush consume can. A served turn
  // is charged whether or not the answer ends up grounded: the store has no
  // refund endpoint, and reliably holding the limit matters more than exempting
  // the rare no-match / refusal.
  if (identity && upstream.ok) {
    const consumed = await consumeQuota(identity);
    if (consumed) quotaSnapshot = consumed;
  }

  const responseHeaders = new Headers();
  const contentType = upstream.headers.get('content-type');
  if (contentType) responseHeaders.set('content-type', contentType);
  const cacheControl = upstream.headers.get('cache-control');
  if (cacheControl) responseHeaders.set('cache-control', cacheControl);
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie);
  }
  // Quota headers reflect the post-consume remaining, so the composer's
  // "N left today" hint is accurate as soon as the turn is served.
  if (quotaSnapshot) setQuotaHeaders(responseHeaders, quotaSnapshot);
  if (identity?.newDeviceId) responseHeaders.append('set-cookie', deviceCookie(identity.newDeviceId));

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;
