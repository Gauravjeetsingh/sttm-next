// Client for the Khalis AI "deep dive" endpoint: the verses a reader selected
// in one Shabad go in; back come other Shabads that express the same principle
// or take it further, each by the one verse search reached.
//
// Mirrors packages/contracts/src/deep-dive.ts in the backend (the zod schemas
// the route validates and answers with).
//
// Reached through the same-origin proxy at /api/khalis-ai/* (see
// app/api/khalis-ai/[...path]/route.ts). That proxy already prefixes
// `/api/khalis-ai/v1/`, so the path here is bare `deep-dive` — it lands on the
// backend's /api/khalis-ai/v1/deep-dive. Like /explain it needs no session
// cookie or CSRF token and is not tied to the daily question quota.
//
// The request carries only verse ids: the selected text and the Shabad around
// it are read from the backend's corpus, never from the app.

const BASE = '/api/khalis-ai';

/** The most verses one deep dive may select (all from one Shabad). */
export const MAXIMUM_DEEP_DIVE_SELECTED_VERSES = 8;

/** One line of a Shabad, verbatim from the corpus. */
export interface DeepDiveVerse {
  /** SikhiToTheMax verse id — the same id space the app sends in. */
  verseId: number;
  /** Corpus id, `…:verse:<verseId>`. Stable within a corpus version. */
  evidenceId: string;
  /** 1-based position in the Shabad. */
  ordinal: number;
  /** The Shabad's central line. */
  isRahao: boolean;
  /** Prof. Sahib Singh's English rendering. */
  text: string;
}

/**
 * The search keys the analyzer wrote from the selection, read in the context
 * of its Shabad. Echoed for the debug panel; the reading itself is not
 * surfaced.
 */
export interface DeepDiveAnalysis {
  /** The search keys for Gurbani that expresses the same principle. */
  supportQueries: string[];
  /** The search keys for Gurbani that takes it further. */
  deepenQueries: string[];
}

/**
 * `supports` restates or affirms the same idea; `deepens` takes it further —
 * its root, consequence, or the practice it asks for. `related` only comes
 * back on the fallback path, when search found the Shabad but the reranker
 * didn't judge it (and then both judgements are absent).
 */
export type DeepDiveRelation = 'supports' | 'deepens' | 'related';

/** `provider_relation` when the reranker ran; `normalized_rrf` when it didn't
 *  and the search order stands in. */
export type DeepDiveScoreBasis = 'provider_relation' | 'normalized_rrf';

/** One axis of the reranker's judgement: how strongly, and why, in a sentence. */
export interface DeepDiveJudgement {
  score: number;
  reason: string;
}

export interface DeepDiveRelatedShabad {
  /** 1-based position in `related`. */
  rank: number;
  /** The banidb shabad id, as `"7823"` or `sttm:shabad:7823`. */
  shabadId: string;
  /** The stronger of the two judgements, for the reader's label. */
  relation: DeepDiveRelation;
  /** The score the Shabad is ranked by: the stronger judgement, or the
   *  normalised fused score on the fallback path. 0–1. */
  closeness: number;
  scoreBasis: DeepDiveScoreBasis;
  /** Absent on the fallback path. */
  supports: DeepDiveJudgement | null;
  /** Absent on the fallback path. */
  deepens: DeepDiveJudgement | null;
  /** How much of the whole Shabad carries the connection, 0–1. Absent on the
   *  fallback path. */
  wholeShabadFit: number | null;
  /** The verse search reached. */
  matchedVerse: DeepDiveVerse;
}

export interface DeepDiveResult {
  /** The selected Shabad's id — the app already holds the Shabad itself. */
  shabadId: string;
  /** The selected verses, in the Shabad's order. */
  selectedVerses: DeepDiveVerse[];
  analysis: DeepDiveAnalysis;
  /** Up to 8, ordered by closeness. Empty when nothing qualifies. */
  related: DeepDiveRelatedShabad[];
}

/**
 * The banidb shabad id out of the id the endpoint sends — a bare `"1393"` or
 * the corpus form `sttm:shabad:1393` — so the app can link to its own Shabad
 * page. Null for anything else.
 */
export function toBanidbShabadId(shabadId: string): number | null {
  const match = /^(?:sttm:shabad:)?(\d+)$/u.exec(shabadId);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// The body is normalised rather than trusted: a partial/garbled response would
// otherwise crash the page on `.map()`. Each helper keeps only the items that
// carry what the UI reads, with strings coerced to '' rather than dropped.

const str = (value: unknown): string => (typeof value === 'string' ? value : '');

const num = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

const unit = (value: unknown): number => Math.max(0, Math.min(1, num(value)));

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function toRecords(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    : [];
}

function toRecord(value: unknown): Record<string, unknown> {
  return (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
}

function toVerse(value: unknown): DeepDiveVerse {
  const item = toRecord(value);
  return {
    verseId: num(item.verseId),
    evidenceId: str(item.evidenceId),
    ordinal: num(item.ordinal),
    isRahao: item.isRahao === true,
    text: str(item.text),
  };
}

// A verse is only useful with an id to key on and a line to show.
function toVerses(value: unknown): DeepDiveVerse[] {
  return toRecords(value)
    .map(toVerse)
    .filter((verse) => verse.verseId > 0 && verse.text);
}

function toAnalysis(value: unknown): DeepDiveAnalysis {
  const item = toRecord(value);
  return {
    supportQueries: toStringArray(item.supportQueries),
    deepenQueries: toStringArray(item.deepenQueries),
  };
}

const RELATIONS: DeepDiveRelation[] = ['supports', 'deepens', 'related'];

function toRelation(value: unknown): DeepDiveRelation {
  return RELATIONS.includes(value as DeepDiveRelation) ? (value as DeepDiveRelation) : 'related';
}

// A judgement without a reason is still a judgement; one that isn't an object
// at all is absent (the fallback path).
function toJudgement(value: unknown): DeepDiveJudgement | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  return { score: unit(item.score), reason: str(item.reason) };
}

// A related Shabad is only useful with an id to link to and a line to show.
function toRelated(value: unknown): DeepDiveRelatedShabad[] {
  return toRecords(value)
    .map((item, index) => ({
      shabadId: str(item.shabadId),
      rank: num(item.rank) || index + 1,
      relation: toRelation(item.relation),
      closeness: unit(item.closeness),
      scoreBasis: item.scoreBasis === 'provider_relation' ? ('provider_relation' as const) : ('normalized_rrf' as const),
      supports: toJudgement(item.supports),
      deepens: toJudgement(item.deepens),
      wholeShabadFit: typeof item.wholeShabadFit === 'number' ? unit(item.wholeShabadFit) : null,
      matchedVerse: toVerse(item.matchedVerse),
    }))
    .filter((shabad) => shabad.shabadId && shabad.matchedVerse.verseId > 0 && shabad.matchedVerse.text);
}

/** A body from the endpoint shaped into a DeepDiveResult. */
export function toDeepDiveResult(data: unknown): DeepDiveResult {
  const body = toRecord(data);
  return {
    shabadId: str(body.shabadId),
    selectedVerses: toVerses(body.selectedVerses),
    analysis: toAnalysis(body.analysis),
    related: toRelated(body.related),
  };
}

/** Problem codes the page tells apart; anything else is a generic failure. */
export type DeepDiveProblemCode =
  | 'INVALID_REQUEST'
  | 'ORIGIN_REJECTED'
  | 'VERSE_NOT_FOUND'
  | 'PROVIDER_UNAVAILABLE'
  | 'CORPUS_INDEX_UNAVAILABLE';

/**
 * A failed deep-dive request. Carries the backend's RFC 7807 problem body
 * (`code`, `status`, `retryable`) so the page can tell "no such verse" from a
 * provider blip worth retrying; the message is the backend's wording so a
 * validation rejection (e.g. verses from two Shabads) is legible in the UI
 * instead of only in devtools.
 */
export class DeepDiveError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: DeepDiveProblemCode | string | null = null,
    public readonly retryable = false,
  ) {
    super(message);
    this.name = 'DeepDiveError';
  }
}

/**
 * Explore outward from the selected verses (1–8, all of one Shabad). Duplicates
 * and order don't matter to the backend. A cold call is two model calls plus
 * a search — several seconds; repeats of the same selection are served from
 * the backend's cache.
 */
export async function fetchDeepDive(
  selectedVerseIds: number[],
  signal?: AbortSignal,
): Promise<DeepDiveResult> {
  const res = await fetch(`${BASE}/deep-dive`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'explore', selectedVerseIds }),
    signal,
  });

  if (!res.ok) {
    const problem = toRecord(await res.json().catch(() => null));
    const message = str(problem.detail) || str(problem.title);
    throw new DeepDiveError(
      message ? `${message} (${res.status})` : `Explore Gurbani request failed: ${res.status}`,
      res.status,
      str(problem.code) || null,
      problem.retryable === true,
    );
  }

  return toDeepDiveResult(await res.json());
}
