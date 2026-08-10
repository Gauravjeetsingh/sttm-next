import { NextRequest } from 'next/server';

// Same-origin proxy to the Khalis AI chat backend.
//
// The backend uses sameSite:strict cookies + a strict `Origin === WEB_ORIGIN`
// check and ships no CORS headers, so the browser can't call it cross-origin.
// Requests arrive here on this app's own origin (/api/khalis-ai/*) and are
// forwarded server-side with the Origin the backend expects; its cookies and
// the SSE stream pass straight through, so the chat session lives on this origin.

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

async function proxy(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const target = `${BACKEND}/api/khalis-ai/v1/${path.join('/')}${request.nextUrl.search}`;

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
  // Re-issue the backend's cookies on this origin so the session lives here.
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie);
  }

  // Stream the body straight through — this is what keeps /chat/turn's SSE live.
  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const DELETE = proxy;
