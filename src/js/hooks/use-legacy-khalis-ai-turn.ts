// Turn-running logic for the legacy gurbanichatbot backend — the counterpart to
// runKhalisAiTurn / runKhalisAiRegeneration in use-khalis-ai-turn.ts, producing
// the exact same KhalisAiTurnState shape from a completely different backend (a
// plain search + rephrase call pair, no streaming, no server-side session). Kept
// in its own file so the legacy backend's request shaping doesn't get tangled
// into the primary (new-backend) turn logic; use-khalis-ai-turn.ts just imports
// these two functions and picks between them behind the USE_LEGACY_CHATBOT flag.
import { legacySearch, legacyRephrase } from '@/util/legacy-chatbot-api';
import { KhalisAiQuotaError } from '@/util/khalis-ai-api';
import type { KhalisAiTurnState } from './use-khalis-ai-turn';

const INITIAL: KhalisAiTurnState = {
  status: 'idle',
  stage: null,
  answer: null,
  selectedShabadId: null,
  relatedShabadIds: [],
  message: null,
  groundedVerseId: null,
  turnId: null,
  turnVersion: null,
};

function legacyTurnId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? `legacy-${crypto.randomUUID()}`
    : `legacy-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// Runs a turn against the legacy backend: a plain search for candidate verses
// followed by one rephrase call grounded in the best match. No live progress
// stream (it's two plain requests, not SSE) — the UI just sees 'loading' the
// whole time, same typing-dots treatment either way.
export async function runLegacyKhalisAiTurn(
  question: string,
  onUpdate: (state: KhalisAiTurnState) => void,
  signal?: AbortSignal,
): Promise<void> {
  let state: KhalisAiTurnState = { ...INITIAL, status: 'loading' };
  const emit = (patch: Partial<KhalisAiTurnState>) => {
    state = { ...state, ...patch };
    onUpdate(state);
  };
  emit({});

  try {
    const results = await legacySearch(question);
    if (signal?.aborted) return;
    if (results.length === 0) {
      // No explicit message — the UI already falls back to
      // "No matching Gurbani was found for this question." for 'no_match'.
      emit({ status: 'no_match' });
      return;
    }

    // De-duped, in the order the backend ranked them (best match first).
    // The API returns ShabadID/VerseID as numbers — coerce to strings here so
    // every id downstream (selectedShabadId, relatedShabadIds, the URL's `id`
    // param) is the string type the rest of the app assumes.
    const legacyVerseIds: Record<string, string> = {};
    const legacyAllShabadIds: string[] = [];
    results.forEach(({ Payload }) => {
      const shabadId = String(Payload.ShabadID);
      if (!(shabadId in legacyVerseIds)) {
        legacyVerseIds[shabadId] = String(Payload.VerseID);
        legacyAllShabadIds.push(shabadId);
      }
    });
    const [selectedShabadId] = legacyAllShabadIds;
    const relatedShabadIds = legacyAllShabadIds.filter((id) => id !== selectedShabadId);

    const rephrased = await legacyRephrase(question, selectedShabadId, legacyVerseIds[selectedShabadId]);
    if (signal?.aborted) return;

    emit({
      status: 'answered',
      answer: rephrased.rephrased_translation,
      selectedShabadId,
      relatedShabadIds,
      groundedVerseId: Number(legacyVerseIds[selectedShabadId]),
      turnId: legacyTurnId(),
      turnVersion: 0,
      legacyVerseIds,
      legacyAllShabadIds,
    });
  } catch (err) {
    if (signal?.aborted) return;
    if (err instanceof KhalisAiQuotaError) {
      emit({ status: 'rate_limited', stage: null, quota: err.quota });
    } else {
      emit({ status: 'error', stage: null });
    }
  }
}

// Re-grounds an existing legacy turn's answer in a different candidate shabad
// from its own original search results (mirrors runKhalisAiRegeneration's role
// for the new backend, without needing a server-side turn to ask again).
export async function runLegacyKhalisAiRegeneration(
  question: string,
  selectedShabadId: string,
  verseId: string,
  relatedShabadIds: string[],
  legacyVerseIds: Record<string, string>,
  legacyAllShabadIds: string[],
  onUpdate: (state: KhalisAiTurnState) => void,
  signal?: AbortSignal,
): Promise<void> {
  let state: KhalisAiTurnState = { ...INITIAL, status: 'loading' };
  const emit = (patch: Partial<KhalisAiTurnState>) => {
    state = { ...state, ...patch };
    onUpdate(state);
  };
  emit({});

  try {
    const rephrased = await legacyRephrase(question, selectedShabadId, verseId);
    if (signal?.aborted) return;
    emit({
      status: 'answered',
      answer: rephrased.rephrased_translation,
      selectedShabadId,
      relatedShabadIds,
      groundedVerseId: Number(verseId),
      turnId: legacyTurnId(),
      turnVersion: 0,
      legacyVerseIds,
      legacyAllShabadIds,
    });
  } catch (err) {
    if (signal?.aborted) return;
    if (err instanceof KhalisAiQuotaError) {
      emit({ status: 'rate_limited', stage: null, quota: err.quota });
    } else {
      emit({ status: 'error', stage: null });
    }
  }
}