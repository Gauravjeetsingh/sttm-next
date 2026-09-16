// The Gurmukhi for the verses a deep dive shows.
//
// The deep-dive endpoint returns only the English line of each verse (the
// corpus holds Published Translations). The Gurmukhi comes from banidb, one
// request per Shabad — the selected one and each related one — keyed by
// verse id so a card can pair the two.

import { buildApiUrl } from '@sttm/banidb';

import type { Verse } from '@/components/ShabadReview/interfaces';

/** Unicode Gurmukhi by SikhiToTheMax verse id. */
export type GurmukhiByVerse = ReadonlyMap<number, string>;

async function loadShabadGurmukhi(shabadId: number, signal?: AbortSignal): Promise<[number, string][]> {
  const res = await fetch(buildApiUrl({ id: shabadId, API_URL: process.env.API_URL }), { signal });
  if (!res.ok) throw new Error(`shabad ${shabadId} request failed: ${res.status}`);
  const data = await res.json();
  const verses: Verse[] = Array.isArray(data?.verses) ? data.verses : [];
  // `verse.unicode` is the real Gurmukhi (U+0A00 block); `verse.gurmukhi` is
  // the legacy ASCII form that only reads as Gurmukhi in the bundled fonts.
  return verses
    .filter((verse) => verse?.verseId != null && verse.verse?.unicode)
    .map((verse) => [verse.verseId, verse.verse.unicode]);
}

/**
 * The Gurmukhi of every verse in the given banidb Shabads. Best-effort: a
 * Shabad that fails to load simply contributes nothing, and its cards show
 * the translation alone. An abort still propagates.
 */
export async function loadGurmukhi(
  shabadIds: number[],
  signal?: AbortSignal,
): Promise<GurmukhiByVerse> {
  const results = await Promise.allSettled(
    [...new Set(shabadIds)].map((id) => loadShabadGurmukhi(id, signal)),
  );
  const gurmukhi = new Map<number, string>();
  for (const result of results) {
    if (result.status === 'fulfilled') {
      for (const [verseId, text] of result.value) gurmukhi.set(verseId, text);
    } else if ((result.reason as Error)?.name === 'AbortError') {
      throw result.reason;
    }
  }
  return gurmukhi;
}
