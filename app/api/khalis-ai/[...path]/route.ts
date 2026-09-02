import { NextRequest } from 'next/server';

import {
  QUOTA_ENABLED,
  peekQuota,
  consumeQuota,
  setQuotaHeaders,
  deviceCookie,
  rateLimitedResponse,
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
    const { quota, newDeviceId } = await peekQuota(request);
    const headers = new Headers({
      'content-type': 'application/json',
      'cache-control': 'no-store',
    });
    if (quota) setQuotaHeaders(headers, quota);
    if (newDeviceId) headers.append('set-cookie', deviceCookie(newDeviceId));
    const body = quota
      ? { limit: quota.limit, remaining: quota.remaining, resetsAt: quota.resetsAt }
      : {};
    return new Response(JSON.stringify(body), { status: 200, headers });
  }

  // Daily limit: peek before forwarding; count only on a served (2xx) turn.
  const isTurn = request.method === 'POST' && pathStr === 'chat/turn';
  let newDeviceId: string | null = null;

  if (QUOTA_ENABLED && isTurn) {
    const { quota, newDeviceId: nd } = await peekQuota(request);
    newDeviceId = nd;
    if (quota && !quota.allowed) return rateLimitedResponse(quota, nd);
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

  let quota: QuotaResult | null = null;
  if (
    QUOTA_ENABLED &&
    isTurn &&
    upstream.status >= 200 &&
    upstream.status < 300
  ) {
    ({ quota } = await consumeQuota(request));
  }

  const responseHeaders = new Headers();
  const contentType = upstream.headers.get('content-type');
  if (contentType) responseHeaders.set('content-type', contentType);
  const cacheControl = upstream.headers.get('cache-control');
  if (cacheControl) responseHeaders.set('cache-control', cacheControl);
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie);
  }
  if (quota) setQuotaHeaders(responseHeaders, quota);
  if (newDeviceId) responseHeaders.append('set-cookie', deviceCookie(newDeviceId));

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;
