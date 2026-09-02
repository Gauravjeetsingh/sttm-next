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

  // Daily limit: peek before forwarding; count only when the turn actually
  // produces a grounded answer (see the tee below).
  const isTurn = request.method === 'POST' && pathStr === 'chat/turn';
  let newDeviceId: string | null = null;
  let peekedQuota: QuotaResult | null = null;

  if (QUOTA_ENABLED && isTurn) {
    const { quota, newDeviceId: nd } = await peekQuota(request);
    newDeviceId = nd;
    peekedQuota = quota;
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

  const responseHeaders = new Headers();
  const contentType = upstream.headers.get('content-type');
  if (contentType) responseHeaders.set('content-type', contentType);
  const cacheControl = upstream.headers.get('cache-control');
  if (cacheControl) responseHeaders.set('cache-control', cacheControl);
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie);
  }
  // Quota headers reflect the pre-forward peek — the actual consume happens after
  // the stream ends (we don't yet know if the answer was grounded). The composer
  // re-peeks when the turn settles, so the "N left today" hint stays accurate.
  if (peekedQuota) setQuotaHeaders(responseHeaders, peekedQuota);
  if (newDeviceId) responseHeaders.append('set-cookie', deviceCookie(newDeviceId));

  // A served turn streams a terminal event whose `outcome` says what happened.
  // Only `answer_complete` is a real answer worth a question; source_only /
  // no_match / refusal / error are non-answers (e.g. the grounding LLM timing
  // out and falling back to "read the Shabad directly") and must not burn quota,
  // mirroring the legacy no-match rule. Tee the SSE through to the client so
  // streaming is preserved, and consume once the outcome is known.
  if (QUOTA_ENABLED && isTurn && upstream.ok && upstream.body) {
    return new Response(consumeOnGroundedAnswer(upstream.body, request), {
      status: upstream.status,
      headers: responseHeaders,
    });
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

// Pass the turn's SSE stream through unchanged while watching for its terminal
// event, then consume one question only if the answer was actually grounded
// (`outcome: "answer_complete"`). The consume runs on stream end, so a provider
// timeout / refusal / no-match never charges the user.
function consumeOnGroundedAnswer(
  upstreamBody: ReadableStream<Uint8Array>,
  request: NextRequest,
): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  let sse = '';
  const transform = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      controller.enqueue(chunk);
      sse += decoder.decode(chunk, { stream: true });
    },
    async flush() {
      sse += decoder.decode();
      if (terminalOutcome(sse) === 'answer_complete') {
        await consumeQuota(request);
      }
    },
  });
  return upstreamBody.pipeThrough(transform);
}

// The `outcome` on the turn's terminal SSE event (answer_complete | source_only
// | no_match | refusal | error), or null if no terminal event arrived (e.g. the
// client aborted mid-stream — not charged).
function terminalOutcome(sse: string): string | null {
  for (const frame of sse.split(/\r?\n\r?\n/)) {
    if (!/^event:[ \t]*terminal[ \t]*$/m.test(frame)) continue;
    const data = frame
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice('data:'.length).trim())
      .join('');
    try {
      const envelope = JSON.parse(data) as { data?: { outcome?: string } };
      return envelope.data?.outcome ?? null;
    } catch {
      return null;
    }
  }
  return null;
}

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;
