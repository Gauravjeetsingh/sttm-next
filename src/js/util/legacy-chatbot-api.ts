// Client for the legacy Gurbani ChatBot backend (gurbanichatbot.sikhitothemax.org)
// — the same service the old /search "Ask a Question" flow uses (see
// pages/Search/index.tsx). Used as a drop-in alternative to the newer Khalis AI
// backend (khalis-ai-api.ts) behind the USE_LEGACY_CHATBOT flag; see
// use-khalis-ai-turn.ts for where the two are switched between.
//
// Two calls per question: `search` finds candidate verses (ranked by an
// embedding-distance score — lower is a closer match), `rephrase` generates the
// answer text grounded in one specific verse.

interface LegacySearchPayload {
  // The API returns these as numbers (not strings, despite how they may look
  // in a quick inspection) — coerce with String(...) at every call site that
  // needs a banidb-style string id (the rest of the Khalis AI state machine,
  // e.g. `resolvedId.split(',')` in pages/Shabad/index.tsx, assumes a string).
  VerseID: string | number;
  SourceID: string;
  WriterID: number;
  RaagID: number;
  ShabadID: string | number;
}

export interface LegacySearchResult {
  Score: number;
  Payload: LegacySearchPayload;
}

export interface LegacyRephraseResponse {
  shabad_id: number;
  query: string;
  rephrased_translation: string;
  original_translation: string;
  verse: { gurmukhi: string; unicode: string };
  metadata: { source_id: string; writer_id: number; raag_id: number };
}

import { authHeader, readQuota, KhalisAiQuotaError } from './khalis-ai-api';

// Lower score = closer match for this API — mirrors the cutoff already used by
// the legacy /search page's own chatbot flow.
const SCORE_THRESHOLD = 1.15;

// Same-origin proxy that gates the legacy AI against the shared daily quota (see
// app/api/legacy-ai/[...path]/route.ts). The auth token lets the quota key on
// the logged-in user (5/day) rather than the anonymous device (1/day).
const BASE = '/api/legacy-ai';

export async function legacySearch(query: string): Promise<LegacySearchResult[]> {
  const processedQuery = [...query.matchAll(/[a-zA-Z0-9 ]/g)].join('');
  const url = `${BASE}/search/?query=${encodeURIComponent(processedQuery)}&count=20`;
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { ...authHeader() },
  });
  // The `search` call is the quota-gated one; a daily-limit 429 surfaces as the
  // rate-limit notice (same as the new AI).
  if (res.status === 429 && res.headers.get('x-quota-exceeded') === 'daily') {
    throw new KhalisAiQuotaError(
      readQuota(res) ?? { limit: 0, remaining: 0, resetsAt: 0 },
    );
  }
  if (!res.ok) throw new Error(`legacy chatbot search failed: ${res.status}`);
  const data = (await res.json()) as { results: LegacySearchResult[] };
  return (data.results ?? []).filter((r) => r.Score < SCORE_THRESHOLD);
}

export async function legacyRephrase(
  query: string,
  shabadId: string,
  verseId: string,
): Promise<LegacyRephraseResponse> {
  // Trailing slash matters: without it the server 307-redirects to the
  // slashed path, and that redirect's Location header downgrades to http://,
  // which then fails CORS as a cross-origin (scheme-mismatched) request.
  const url =
    `${BASE}/rephrase/?query=${encodeURIComponent(query)}` +
    `&shabad_id=${encodeURIComponent(shabadId)}&verse_id=${encodeURIComponent(verseId)}`;
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { ...authHeader() },
  });
  if (!res.ok) throw new Error(`legacy chatbot rephrase failed: ${res.status}`);
  return res.json();
}