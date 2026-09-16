// Handing the selected lines to the deep-dive page.
//
// The reading pane already holds a verse's Gurmukhi, its translation and its
// Shabad; the deep-dive page, reached by URL, holds only verse ids and has no
// way to look a verse up by id (banidb serves Shabads, not verses). So a link
// into the deep dive stashes what it knows in sessionStorage and the page
// reads it on first render — the selected card is complete at once, with
// nothing fetched. A bare URL (a shared link, a reload later) finds no stash
// and the page falls back to fetching (see pages/DeepDive).

import { ROUTES } from '@/routes';
import { MAXIMUM_DEEP_DIVE_SELECTED_VERSES } from '@/util/deep-dive-api';

const STORAGE_KEY = 'khalis-ai:deep-dive:selection';

/** One selected line as handed over. */
export interface DeepDiveHandoffLine {
  verseId: number;
  /** Unicode Gurmukhi; '' when the source verse had none. */
  gurmukhi: string;
  /** Prof Sahib Singh's English rendering; '' when not merged in. */
  text: string;
}

export interface DeepDiveHandoff {
  shabadId: number;
  lines: DeepDiveHandoffLine[];
}

/**
 * What a verse must carry to be handed over — satisfied by the design
 * system's GurbaniVerse and the app's Verse alike, so the reading pane can
 * pass its verses as they are. `verse.unicode` is the real Gurmukhi (the
 * `gurmukhi` field is the legacy ASCII form); `translation.ai.ss` is Prof
 * Sahib Singh's full English, merged onto the verse by the reading pane.
 */
export interface DeepDiveSourceVerse {
  verseId: number;
  shabadId: number;
  verse: { unicode: string };
  translation?: { ai?: { ss?: string } };
}

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

function toLines(verses: DeepDiveSourceVerse[]): DeepDiveHandoffLine[] {
  return verses.slice(0, MAXIMUM_DEEP_DIVE_SELECTED_VERSES).map((verse) => ({
    verseId: verse.verseId,
    gurmukhi: verse.verse?.unicode ?? '',
    text: verse.translation?.ai?.ss ?? '',
  }));
}

/**
 * The URL of the deep dive into these verses (one to eight lines of one
 * Shabad). It names the Shabad, so even without a stash the page can fetch
 * the Gurmukhi straight away. Pure — pair with stashDeepDiveSelection when
 * the link is followed.
 */
export function deepDiveHref(verses: DeepDiveSourceVerse[]): string {
  const lines = toLines(verses);
  const shabadId = verses[0]?.shabadId;
  const ids = lines.map((line) => line.verseId).join(',');
  return `${ROUTES.DEEP_DIVE}/${ids}${shabadId ? `?shabad=${shabadId}` : ''}`;
}

/** Stash these verses' text for the deep-dive page to show at once. */
export function stashDeepDiveSelection(verses: DeepDiveSourceVerse[]): void {
  const shabadId = verses[0]?.shabadId;
  if (!shabadId) return;
  try {
    storage()?.setItem(
      STORAGE_KEY,
      JSON.stringify({
        shabadId,
        lines: toLines(verses),
      } satisfies DeepDiveHandoff)
    );
  } catch {
    // Storage full or blocked: the page fetches instead.
  }
}

/** The deep-dive URL for these verses, with their text stashed for the page. */
export function toDeepDiveURL(verses: DeepDiveSourceVerse[]): string {
  stashDeepDiveSelection(verses);
  return deepDiveHref(verses);
}

/**
 * The stashed lines, if they are for exactly these verses (any order);
 * otherwise null — a stale stash from another dive is never shown.
 */
export function readDeepDiveHandoff(
  verseIds: number[]
): DeepDiveHandoff | null {
  let parsed: unknown;
  try {
    const raw = storage()?.getItem(STORAGE_KEY);
    if (!raw) return null;
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  const data = parsed as Partial<DeepDiveHandoff> | null;
  if (!data || typeof data !== 'object' || !Array.isArray(data.lines))
    return null;
  const shabadId = Number(data.shabadId);
  if (!Number.isSafeInteger(shabadId) || shabadId <= 0) return null;
  const lines: DeepDiveHandoffLine[] = data.lines
    .filter(
      (line): line is DeepDiveHandoffLine => !!line && typeof line === 'object'
    )
    .map((line) => ({
      verseId: Number(line.verseId),
      gurmukhi: typeof line.gurmukhi === 'string' ? line.gurmukhi : '',
      text: typeof line.text === 'string' ? line.text : '',
    }))
    .filter((line) => Number.isSafeInteger(line.verseId) && line.verseId > 0);
  const wanted = new Set(verseIds);
  const stashed = new Set(lines.map((line) => line.verseId));
  if (
    wanted.size !== stashed.size ||
    [...wanted].some((id) => !stashed.has(id))
  )
    return null;
  // In the order asked for.
  const byId = new Map(lines.map((line) => [line.verseId, line]));
  return { shabadId, lines: verseIds.map((id) => byId.get(id)!) };
}
