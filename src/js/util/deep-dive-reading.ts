// A whole Shabad for reading inside the deep dive: every line in order, its
// Gurmukhi from banidb and Prof Sahib Singh's translation from the Sodh feed.
// Cached per Shabad for the session, so a card reopened is instant.

import { buildApiUrl } from '@sttm/banidb';

import type { Verse } from '@/components/ShabadReview/interfaces';
import type { AiTranslationsResponse } from '@/types/ai-translations';
import { pssLine } from '@/util/deep-dive-selection';

export interface ShabadReadingLine {
  verseId: number;
  /** Unicode Gurmukhi; '' when banidb had none. */
  gurmukhi: string;
  /** Prof Sahib Singh's English rendering; '' when the feed had none. */
  text: string;
}

const cache = new Map<number, Promise<ShabadReadingLine[]>>();

async function fetchReading(shabadId: number): Promise<ShabadReadingLine[]> {
  const res = await fetch(buildApiUrl({ id: shabadId, API_URL: process.env.API_URL }));
  if (!res.ok) throw new Error(`shabad ${shabadId} request failed: ${res.status}`);
  const data = await res.json();
  const verses: Verse[] = Array.isArray(data?.verses) ? data.verses : [];
  const lines = verses
    .filter((verse) => verse?.verseId != null)
    .map((verse) => ({ verseId: verse.verseId, gurmukhi: verse.verse?.unicode ?? '' }));
  if (!lines.length) throw new Error(`shabad ${shabadId} has no verses`);

  // The translation is best-effort: without it the lines still read.
  const feed: AiTranslationsResponse | null = await fetch('/api/ai-translations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verse_id: lines.map((line) => line.verseId), bani_type: 'shabad' }),
  })
    .then((r) => (r.ok ? (r.json() as Promise<AiTranslationsResponse>) : null))
    .catch(() => null);

  return lines.map((line) => ({ ...line, text: pssLine(feed?.verses?.[line.verseId]) }));
}

/**
 * The Shabad's lines, in order, with Gurmukhi and translation. One request
 * per Shabad per session; a failed one is forgotten so a retry can succeed.
 */
export function loadShabadReading(shabadId: number): Promise<ShabadReadingLine[]> {
  const cached = cache.get(shabadId);
  if (cached) return cached;
  const pending = fetchReading(shabadId);
  cache.set(shabadId, pending);
  pending.catch(() => cache.delete(shabadId));
  return pending;
}

/** For tests. */
export function clearShabadReadingCache(): void {
  cache.clear();
}
