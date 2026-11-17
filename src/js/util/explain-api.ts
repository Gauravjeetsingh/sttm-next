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

import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants/local-storage-keys';

const BASE = '/api/khalis-ai';

/** One stage of the shabad's argument, in order. */
export interface ExplainProgressionStep {
  heading: string;
  text: string;
}

/**
 * A run of one or more verses explained together. Every input verse (bar
 * headings) lands in exactly one passage, in order, Gurmukhi verbatim.
 */
export interface ExplainedPassage {
  gurmukhi: string[];
  /** Markdown — inline emphasis and paragraph breaks. */
  explanation: string;
}

export interface ExplainKeyTerm {
  term: string;
  meaning: string;
}

export type ExplainPracticeKind = 'notice' | 'remember' | 'practice';

export interface ExplainPractice {
  kind: ExplainPracticeKind;
  text: string;
}

/** Where another published reading of a line departs from Prof. Sahib Singh's. */
export interface ExplainInterpretation {
  source: string;
  url: string;
  verse: string;
  kind: 'grammatical' | 'substantive';
  sahib_singh_reading: string;
  other_reading: string;
  difference: string;
  effect_on_meaning: string;
}

/**
 * Response body — mirrors EXPLAIN_SHABAD_SCHEMA on the backend. `teaching`
 * and each passage's `explanation` are Markdown (paragraphs + inline
 * emphasis); everything else is plain text. Every field is always present;
 * the arrays may be empty except `passages` and `living_this_teaching`.
 */
export interface ShabadExplanation {
  /** Two to four short paragraphs: the problem, the teaching, the change asked
   *  for, and where it leads. */
  teaching: string;
  /** Empty for a shabad too short to have a progression. */
  progression: ExplainProgressionStep[];
  passages: ExplainedPassage[];
  key_terms: ExplainKeyTerm[];
  living_this_teaching: ExplainPractice[];
  /** Empty when nothing differs, or the source lookup failed. */
  other_interpretations: ExplainInterpretation[];
  /** The whole teaching in one memorable thought. */
  one_thought: string;
}

// Thrown by fetchShabadExplanation when the backend has no shabad with the given id.
export class ShabadNotFoundError extends Error {
  constructor(public readonly shabadId: number) {
    super(`shabad ${shabadId} not found`);
    this.name = 'ShabadNotFoundError';
  }
}

// The body is normalised rather than trusted: a partial/garbled response would
// otherwise crash the page on `.map()`. Each helper keeps only the items that
// carry what the UI reads, with strings coerced to '' rather than dropped.

const str = (value: unknown): string => (typeof value === 'string' ? value : '');

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function toRecords(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    : [];
}

function toProgression(value: unknown): ExplainProgressionStep[] {
  return toRecords(value)
    .map((item) => ({ heading: str(item.heading), text: str(item.text) }))
    .filter((step) => step.heading || step.text);
}

function toPassages(value: unknown): ExplainedPassage[] {
  return toRecords(value)
    .map((item) => ({ gurmukhi: toStringArray(item.gurmukhi), explanation: str(item.explanation) }))
    .filter((passage) => passage.gurmukhi.length || passage.explanation);
}

function toKeyTerms(value: unknown): ExplainKeyTerm[] {
  return toRecords(value)
    .map((item) => ({ term: str(item.term), meaning: str(item.meaning) }))
    .filter((entry) => entry.term && entry.meaning);
}

const PRACTICE_KINDS: ExplainPracticeKind[] = ['notice', 'remember', 'practice'];

function toPractices(value: unknown): ExplainPractice[] {
  return toRecords(value)
    .filter(
      (item): item is { kind: ExplainPracticeKind; text: string } =>
        PRACTICE_KINDS.includes(item.kind as ExplainPracticeKind) && typeof item.text === 'string',
    )
    .map(({ kind, text }) => ({ kind, text }))
    .filter((practice) => practice.text);
}

function toInterpretations(value: unknown): ExplainInterpretation[] {
  return toRecords(value)
    .map((item) => ({
      source: str(item.source),
      // Only an http(s) link is rendered as one — anything else is shown as
      // text, so a garbled url can't become a javascript: href.
      url: /^https?:\/\//iu.test(str(item.url)) ? str(item.url) : '',
      verse: str(item.verse),
      kind: item.kind === 'grammatical' ? ('grammatical' as const) : ('substantive' as const),
      sahib_singh_reading: str(item.sahib_singh_reading),
      other_reading: str(item.other_reading),
      difference: str(item.difference),
      effect_on_meaning: str(item.effect_on_meaning),
    }))
    .filter((entry) => entry.source && (entry.other_reading || entry.difference));
}

/** A body from the endpoint (or the cache) shaped into a ShabadExplanation. */
export function toShabadExplanation(data: unknown): ShabadExplanation {
  const body = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  return {
    teaching: str(body.teaching),
    progression: toProgression(body.progression),
    passages: toPassages(body.passages),
    key_terms: toKeyTerms(body.key_terms),
    living_this_teaching: toPractices(body.living_this_teaching),
    other_interpretations: toInterpretations(body.other_interpretations),
    one_thought: str(body.one_thought),
  };
}

/**
 * Explain a shabad by its banidb id. Only the id is sent: the backend looks up
 * the Gurmukhi, teeka and translation itself. A 404 means it has no such
 * shabad.
 */
export async function fetchShabadExplanation(
  shabadId: number,
  signal?: AbortSignal,
): Promise<ShabadExplanation> {
  const res = await fetch(`${BASE}/explain`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ shabadId }),
    signal,
  });

  if (res.status === 404) throw new ShabadNotFoundError(shabadId);

  if (!res.ok) {
    // The backend answers failures with RFC 7807 problem+json
    // ({ title, detail, code, ... }). Surface its wording rather than a bare
    // status code, so a validation rejection is legible in the UI instead of
    // only in devtools.
    const problem = await res.json().catch(() => null);
    const message = problem?.detail || problem?.title;
    throw new Error(message ? `${message} (${res.status})` : `explain request failed: ${res.status}`);
  }

  return toShabadExplanation(await res.json());
}

/**
 * A reader's suggested improvement to an explanation: the explanation as
 * they edited it, beside the one they were shown, with why and on what
 * authority. Both whole explanations are sent so the change can be reviewed
 * as a diff.
 */
export interface ExplainSuggestion {
  original: ShabadExplanation;
  suggested: ShabadExplanation;
  /** Why the change is needed. Required. */
  note: string;
  /** The book, teeka or link the change rests on. Optional. */
  source: string;
}

// Suggestions are kept by the Sodh API, not the Khalis AI backend, reached
// through sttm-next's own /api/explain-suggestions routes. Sodh identifies the
// reader from their SSO token, so these send it — unlike the explain request
// above, which the Khalis AI proxy authenticates by cookie.
const SUGGESTIONS = '/api/explain-suggestions';

function ssoAuthHeader(): Record<string, string> {
  const token = window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
  return token ? { authorization: `Bearer ${token}` } : {};
}

// Sodh answers failures with { status: 'error', message }.
async function suggestionError(res: Response): Promise<Error> {
  const body = await res.json().catch(() => null);
  const message = typeof body?.message === 'string' ? body.message : null;
  return new Error(
    message ? `${message} (${res.status})` : `suggestion request failed: ${res.status}`,
  );
}

/**
 * Save a suggestion. Sodh keeps one open suggestion per reader per shabad, so
 * sending again before it's reviewed replaces the earlier one.
 */
export async function submitExplainSuggestion(
  shabadId: number,
  suggestion: ExplainSuggestion,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(SUGGESTIONS, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...ssoAuthHeader() },
    body: JSON.stringify({
      shabadId,
      original: suggestion.original,
      suggested: suggestion.suggested,
      note: suggestion.note.trim(),
      source: suggestion.source.trim(),
    }),
    signal,
  });

  if (!res.ok) throw await suggestionError(res);
}

/**
 * The reader's open (not yet reviewed) suggestion for this shabad, or null if
 * they have none — to open "Suggest improvements" with what they already sent.
 */
export async function fetchExplainSuggestion(
  shabadId: number,
  signal?: AbortSignal,
): Promise<ExplainSuggestion | null> {
  const res = await fetch(`${SUGGESTIONS}/${shabadId}`, {
    headers: ssoAuthHeader(),
    signal,
  });

  if (!res.ok) throw await suggestionError(res);

  const saved = (await res.json())?.suggestion;
  if (!saved || typeof saved !== 'object') return null;
  // Through the same shaper as a served explanation, so the client can compare
  // `original` with what it's showing field for field.
  return {
    original: toShabadExplanation(saved.original),
    suggested: toShabadExplanation(saved.suggested),
    note: str(saved.note),
    source: str(saved.source),
  };
}
