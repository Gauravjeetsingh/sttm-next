// Client for the Khalis AI "find a Shabad" endpoint (`/find <description>`).
//
// Reached through the same-origin proxy at /api/khalis-ai/* like explain-api:
// the path here is just `find`, which lands on the backend's
// /api/khalis-ai/v1/find. The backend searches BaniDB for the description and
// returns ids only; each result is rendered from BaniDB here.

const BASE = '/api/khalis-ai';

/** One Shabad the description matched, best first. */
export interface FoundShabad {
  shabadId: string;
  /** The line that best matches the description, when there is one. */
  verseId: string | null;
}

interface FindResponseResult {
  shabadId?: unknown;
  verseId?: unknown;
}

const toId = (value: unknown): string | null =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? String(value) : null;

/** The endpoint's results as FoundShabads, dropping any without a usable id. */
export function toFoundShabads(data: unknown): FoundShabad[] {
  const results = (data as { results?: unknown } | null)?.results;
  if (!Array.isArray(results)) return [];
  return results.flatMap((item: FindResponseResult) => {
    const shabadId = toId(item?.shabadId);
    return shabadId ? [{ shabadId, verseId: toId(item?.verseId) }] : [];
  });
}

export async function findShabads(query: string, signal?: AbortSignal): Promise<FoundShabad[]> {
  const res = await fetch(`${BASE}/find`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query }),
    signal,
  });

  if (!res.ok) {
    // RFC 7807 problem+json, as with explain: surface its wording.
    const problem = await res.json().catch(() => null);
    const message = problem?.detail || problem?.title;
    throw new Error(message ? `${message} (${res.status})` : `find request failed: ${res.status}`);
  }

  return toFoundShabads(await res.json());
}
