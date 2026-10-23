// Client for the Khalis AI router: is a chat message a question to answer, or a
// search for a Shabad or Bani to answer with /find?
//
// Reached through the same-origin proxy at /api/khalis-ai/* like find-api.
// Routing must never stop the chat, so every failure reads as "ask".

const BASE = '/api/khalis-ai';

/** The router must be at least this sure before a message becomes a find. */
export const AUTO_FIND_MIN_CONFIDENCE = 0.7;

/**
 * How long to wait for the router before answering the message as usual. Room
 * for its first model (2.5s) and, when that fails, its fallback (3s).
 */
const ROUTE_TIMEOUT_MS = 6_000;

export type MessageRoute = { route: 'ask' } | { route: 'find'; query: string };

const ASK: MessageRoute = { route: 'ask' };

/** The endpoint's decision as a MessageRoute; anything unusable is "ask". */
export function toMessageRoute(data: unknown): MessageRoute {
  const value = data as { route?: unknown; confidence?: unknown; findQuery?: unknown } | null;
  if (
    value?.route === 'find' &&
    typeof value.confidence === 'number' &&
    value.confidence >= AUTO_FIND_MIN_CONFIDENCE &&
    typeof value.findQuery === 'string' &&
    value.findQuery.trim()
  ) {
    return { route: 'find', query: value.findQuery.trim() };
  }
  return ASK;
}

export async function routeMessage(message: string, signal?: AbortSignal): Promise<MessageRoute> {
  // The reader's cancel or the timeout, whichever comes first. Built by hand:
  // AbortSignal.any is missing from older Safari.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ROUTE_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });
  const combined = controller.signal;
  try {
    const res = await fetch(`${BASE}/route`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message }),
      signal: combined,
    });
    if (!res.ok) return ASK;
    return toMessageRoute(await res.json());
  } catch (error) {
    // The reader cancelled (reset, new chat): let the caller drop the turn.
    if (signal?.aborted) throw error;
    return ASK;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
