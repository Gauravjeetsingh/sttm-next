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

// Proxy to the legacy Gurbani ChatBot backend, added so the legacy AI is gated
// against the SAME daily quota as the new AI (one question is one question,
// regardless of backend). Enforcement lives here because the quota is server-
// side; the legacy client used to call gurbanichatbot directly. See
// DAILY-QUESTION-LIMITS.md.

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BACKEND = (
  process.env.GURBANIBOT_URL || 'https://gurbanichatbot.sikhitothemax.org/'
).replace(/\/+$/, '');

function forwardHeaders(request: NextRequest): Headers {
  const headers = new Headers();
  for (const name of ['content-type', 'accept']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  // Note: the caller's Authorization header is read for the quota check but NOT
  // forwarded to gurbanichatbot (it doesn't need it).
  return headers;
}

async function proxy(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const pathStr = path.join('/');
  // gurbanichatbot's endpoints require a trailing slash (`/search/`, `/rephrase/`)
  // — without it they 308-redirect. The client calls this proxy WITHOUT a
  // trailing slash (so Next doesn't redirect first); we re-add it here.
  const target = `${BACKEND}/${pathStr}/${request.nextUrl.search}`;

  // A legacy "question" is one `search` call; `rephrase` is the same question's
  // second leg, so only `search` is counted.
  const isQuestion = pathStr.replace(/\/$/, '') === 'search';
  let newDeviceId: string | null = null;

  if (QUOTA_ENABLED && isQuestion) {
    const { quota, newDeviceId: nd } = await peekQuota(request);
    newDeviceId = nd;
    if (quota && !quota.allowed) return rateLimitedResponse(quota, nd);
  }

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers: forwardHeaders(request),
      body: hasBody ? await request.text() : undefined,
      redirect: 'manual',
    });
  } catch {
    return new Response(JSON.stringify({ error: 'legacy_ai_unreachable' }), {
      status: 502,
      headers: { 'content-type': 'application/json' },
    });
  }

  const served = upstream.status >= 200 && upstream.status < 300;

  // For a `search` question, read the JSON so we can count only a real answer:
  // if no result clears the score threshold it's a "no match", which shouldn't
  // consume a question. (Kept in sync with legacy-chatbot-api's SCORE_THRESHOLD.)
  let bodyText: string | null = null;
  let hasMatch = true;
  if (QUOTA_ENABLED && isQuestion && served) {
    bodyText = await upstream.text();
    hasMatch = searchHasMatch(bodyText);
  }

  let quota: QuotaResult | null = null;
  if (QUOTA_ENABLED && isQuestion && served && hasMatch) {
    ({ quota } = await consumeQuota(request));
  }

  const responseHeaders = new Headers();
  const contentType = upstream.headers.get('content-type');
  if (contentType) responseHeaders.set('content-type', contentType);
  if (quota) setQuotaHeaders(responseHeaders, quota);
  if (newDeviceId) responseHeaders.append('set-cookie', deviceCookie(newDeviceId));

  // If we read the body for the match check, return it (the stream is consumed).
  return new Response(bodyText ?? upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

// Legacy search "no match" = no result under the score threshold. Mirrors
// legacy-chatbot-api.ts's SCORE_THRESHOLD so the count matches what the user
// actually sees as an answer.
const SCORE_THRESHOLD = 1.15;
function searchHasMatch(bodyText: string): boolean {
  try {
    const data = JSON.parse(bodyText) as { results?: { Score: number }[] };
    return (data.results ?? []).some((r) => r.Score < SCORE_THRESHOLD);
  } catch {
    // Unparseable — treat as a match so we don't silently give free questions.
    return true;
  }
}

export const GET = proxy;
export const POST = proxy;
