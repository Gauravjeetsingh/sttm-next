// Explanations the chat has already fetched, kept in localStorage so the
// /explain/<shabadId> article opens with what the chat showed instead of
// running the model again for a shabad it just explained. The page still
// fetches when nothing is cached (a shared link, a cleared browser), so this
// is a shortcut, never the source of truth.

import { toShabadExplanation, type ShabadExplanation } from '@/util/explain-api';

// Versioned with the response shape: an entry cached under the old schema
// (summary / verses / key_takeaways) has nothing the article can render, so a
// new shape gets a new key and the old entries are simply never read again.
// v3: other_interpretations became one paragraph rather than a list of
// sourced readings; a v2 entry would show the article without that section.
const STORAGE_KEY = 'khalis-ai:explanations:v3';
// Enough for a reading session; explanations are a few KB each, and the store
// is one JSON blob so it must stay well inside the localStorage quota.
const MAX_ENTRIES = 20;

interface CachedExplanation {
  explanation: ShabadExplanation;
  savedAt: number;
}

type ExplanationStore = Record<string, CachedExplanation>;

function readStore(): ExplanationStore {
  try {
    if (typeof window === 'undefined') return {};
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/** The cached explanation for a shabad, or null when none has been fetched. */
export function readCachedExplanation(shabadId: number | string): ShabadExplanation | null {
  const entry = readStore()[String(shabadId)];
  if (!entry?.explanation) return null;
  // Normalised on the way out as well as in: storage is writable by anything
  // on the origin, and the article must not crash on a hand-edited entry.
  const explanation = toShabadExplanation(entry.explanation);
  return explanation.teaching || explanation.passages.length ? explanation : null;
}

/** Remember an explanation, dropping the oldest once the store is full. */
export function cacheExplanation(shabadId: number | string, explanation: ShabadExplanation): void {
  try {
    if (typeof window === 'undefined') return;
    const store = readStore();
    store[String(shabadId)] = { explanation, savedAt: Date.now() };
    const kept = Object.entries(store)
      .sort(([, a], [, b]) => b.savedAt - a.savedAt)
      .slice(0, MAX_ENTRIES);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Ignore storage failures (private mode / quota) — the page refetches.
  }
}
