// The selected lines themselves, ahead of the deep dive.
//
// A deep dive takes several seconds, but the reader already chose these lines
// and should see them at once. Their translation comes from the Sodh feed at
// /api/ai-translations (Prof Sahib Singh's `pss`, the same rendering the deep
// dive's corpus holds), which answers in a moment. Their Gurmukhi needs the
// Shabad, so the page gets that from banidb when the link says which Shabad
// (see loadGurmukhi) and otherwise once the deep dive names it.

import type { AiTranslationEntry, AiTranslationsResponse } from '@/types/ai-translations';

/** A selected line as the graph shows it before the deep dive answers. */
export interface SelectedLine {
  verseId: number;
  /** Prof Sahib Singh's English rendering; '' when the feed had none. */
  text: string;
}

/**
 * The English line for each selected verse, in the order given. Best-effort:
 * a verse the feed has no line for is kept with an empty text, so the card
 * still lists it by id; a failed request yields the ids alone. An abort
 * still propagates.
 */
export async function loadSelectedLines(verseIds: number[], signal?: AbortSignal): Promise<SelectedLine[]> {
  const bare = verseIds.map((verseId) => ({ verseId, text: '' }));
  let data: AiTranslationsResponse | null = null;
  try {
    const res = await fetch('/api/ai-translations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verse_id: verseIds, bani_type: 'shabad' }),
      signal,
    });
    if (res.ok) data = (await res.json()) as AiTranslationsResponse;
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
  }
  if (!data) return bare;
  return bare.map(({ verseId }) => ({ verseId, text: pssLine(data?.verses?.[verseId]) }));
}

/** Prof Sahib Singh's full line (`pss`) out of one verse's feed entries. */
export function pssLine(entries: unknown): string {
  return Array.isArray(entries)
    ? entries
        .filter((entry: AiTranslationEntry) => entry?.type === 'pss' && entry.translation_text)
        .map((entry: AiTranslationEntry) => entry.translation_text)
        .join(' ')
        .trim()
    : '';
}
