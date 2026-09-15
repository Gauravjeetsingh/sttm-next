// Client for the Khalis AI "explain this Shabad" endpoint.
//
// Reached through the same-origin proxy at /api/khalis-ai/* (see
// app/api/khalis-ai/[...path]/route.ts). That proxy already prefixes
// `/api/khalis-ai/v1/`, so the path here is just `explain` — it lands on the
// backend's /api/khalis-ai/v1/explain. Sending 'v1/explain' from here would
// double the prefix.
//
// Unlike chat/turn this endpoint is not tied to the daily question quota, so it
// sends no auth header: `authHeader()` exists purely so the proxy can identify a
// user for quota, and the proxy never forwards Authorization upstream anyway.
// Backend session auth travels on the cookie the proxy does forward.

import { buildApiUrl } from '@sttm/banidb';

import type { Verse } from '@/components/ShabadReview/interfaces';
import type { AiTranslationEntry, AiTranslationsResponse } from '@/types/ai-translations';

const BASE = '/api/khalis-ai';

/** One verse as the explain endpoint wants it. */
export interface ExplainVerseInput {
  gurmukhi: string;
  /** Prof Sahib Singh's Punjabi teeka (translation.pu.ss). */
  puu_ss: string;
  /** Prof Sahib Singh's full English translation (`translation.ai.ss` on the
   *  merged verse), not the abridged short version. */
  translation: string;
}

export interface ExplainedVerse {
  gurmukhi: string;
  explanation: string;
}

/** Response body — mirrors EXPLAIN_SHABAD_SCHEMA on the backend. */
export interface ShabadExplanation {
  summary: string;
  verses: ExplainedVerse[];
  key_takeaways: string[];
  daily_routine: string[];
}

/**
 * Shape banidb verses into the endpoint's payload.
 *
 * `verse.unicode` is the real Gurmukhi (U+0A00 block); `verse.gurmukhi` is the
 * legacy ASCII form that only reads as Gurmukhi in the bundled fonts, so it
 * would reach the model as latin gibberish. Same reason the teeka is taken as
 * `pu.ss.unicode` rather than `pu.ss.gurmukhi`.
 *
 * The English comes from `translation.ai.ss`. That block is NOT on the banidb
 * payload — the reading pane merges it in from /api/ai-translations and stores
 * the result on the shabad context, so this must be given the merged verses the
 * shabad page already holds. Note `ai.ss` is Prof Sahib Singh's full
 * translation; `ai.pss` is the word-by-word pad arth and `ai.pssSimple` the
 * abridged version (see ShabadContent's mergeAiTranslations).
 *
 * Verses missing both meanings are dropped — they'd give the model a line with
 * nothing to explain from.
 */
export function toExplainVerses(verses: Verse[]): ExplainVerseInput[] {
  return verses
    .map((verse) => ({
      gurmukhi: verse.verse?.unicode ?? '',
      puu_ss: verse.translation?.pu?.ss?.unicode ?? '',
      translation: verse.translation?.ai?.ss ?? '',
    }))
    .filter((verse) => verse.gurmukhi && (verse.puu_ss || verse.translation));
}

// Thrown by loadExplainVerses when banidb has no shabad with the given id.
export class ShabadNotFoundError extends Error {
  constructor(public readonly shabadId: number) {
    super(`shabad ${shabadId} not found`);
    this.name = 'ShabadNotFoundError';
  }
}

/**
 * Loads a shabad by its banidb id, shaped for the explain endpoint — for an
 * `/explain <id>` typed into the composer, where the shabad is not the one
 * the reading pane holds (and may not exist at all).
 *
 * banidb carries the Gurmukhi and Prof Sahib Singh's Punjabi teeka; the
 * English comes from /api/ai-translations, merged in the same way the
 * reading pane does (its `pss` entries → `translation.ai.ss`). That second
 * request is best-effort: without it the explanation still has the teeka to
 * work from.
 */
export async function loadExplainVerses(
  shabadId: number,
  signal?: AbortSignal,
): Promise<ExplainVerseInput[]> {
  const res = await fetch(buildApiUrl({ id: shabadId, API_URL: process.env.API_URL }), {
    signal,
  });
  if (res.status === 404) throw new ShabadNotFoundError(shabadId);
  if (!res.ok) throw new Error(`shabad request failed: ${res.status}`);
  const data = await res.json();
  const verses: Verse[] = Array.isArray(data?.verses) ? data.verses : [];
  if (!verses.length) throw new ShabadNotFoundError(shabadId);

  const ai = await fetch('/api/ai-translations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      verse_id: verses.map((verse) => verse.verseId).filter((id) => id != null),
      bani_type: 'shabad',
    }),
    signal,
  })
    .then((r) => (r.ok ? (r.json() as Promise<AiTranslationsResponse>) : null))
    .catch((error: Error) => {
      if (error?.name === 'AbortError') throw error;
      return null;
    });

  return toExplainVerses(
    verses.map((verse) => {
      const entries = ai?.verses?.[verse.verseId];
      const english = Array.isArray(entries)
        ? entries
            .filter((entry: AiTranslationEntry) => entry?.type === 'pss' && entry.translation_text)
            .map((entry) => entry.translation_text)
            .join(' ')
        : '';
      return {
        ...verse,
        translation: { ...verse.translation, ai: { ss: english } },
      };
    }),
  );
}

// Arrays are normalised rather than trusted: a partial/garbled body would
// otherwise crash the page on `.map()`.
function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function toExplainedVerses(value: unknown): ExplainedVerse[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is ExplainedVerse =>
      !!item && typeof item.gurmukhi === 'string' && typeof item.explanation === 'string')
    .map(({ gurmukhi, explanation }) => ({ gurmukhi, explanation }));
}

export async function fetchShabadExplanation(
  shabadId: number,
  verses: ExplainVerseInput[],
  signal?: AbortSignal,
): Promise<ShabadExplanation> {
  const res = await fetch(`${BASE}/explain`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ shabadId, verses }),
    signal,
  });

  if (!res.ok) {
    // The backend answers failures with RFC 7807 problem+json
    // ({ title, detail, code, ... }). Surface its wording rather than a bare
    // status code, so a validation rejection is legible in the UI instead of
    // only in devtools.
    const problem = await res.json().catch(() => null);
    const message = problem?.detail || problem?.title;
    throw new Error(message ? `${message} (${res.status})` : `explain request failed: ${res.status}`);
  }

  const data = await res.json();
  return {
    summary: typeof data?.summary === 'string' ? data.summary : '',
    verses: toExplainedVerses(data?.verses),
    key_takeaways: toStringArray(data?.key_takeaways),
    daily_routine: toStringArray(data?.daily_routine),
  };
}
