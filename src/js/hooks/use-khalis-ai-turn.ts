import { useState, useCallback, useEffect, useRef } from 'react';
import { askTurn, resetKhalisAiSession, TurnEvent, TurnStage } from '@/util/khalis-ai-api';
import { toBanidbShabadId } from '@/util/khalis-ai-ids';

export type KhalisAiStatus =
  | 'idle'
  | 'loading'
  | 'answered'
  | 'no_match'
  | 'refused'
  | 'error';

export interface KhalisAiTurnState {
  status: KhalisAiStatus;
  // Current progress stage while loading (searching / generating / …).
  stage: TurnStage | null;
  // The grounded answer text (the "rephrasing"), when answered.
  answer: string | null;
  // banidb ShabadID of the selected (primary) shabad.
  selectedShabadId: string | null;
  // banidb ShabadIDs of the related shabads (excludes the selected one).
  relatedShabadIds: string[];
  // A human message for source_only / no_match outcomes.
  message: string | null;
  // True when the answer is grounded in the shabad's Rahao unit (vs the whole
  // shabad) — kept as a fallback signal for the client-side Rahao heuristic.
  groundedInRahao: boolean;
  // banidb verseId of the exact panktee the answer is grounded in, taken from
  // the grounding search unit's startVerseId (Rahao line when grounded in
  // Rahao, otherwise the shabad/chunk's first content line). Null until a
  // backend that supplies it answers — the reading pane then highlights it.
  groundedVerseId: number | null;
}

const INITIAL: KhalisAiTurnState = {
  status: 'idle',
  stage: null,
  answer: null,
  selectedShabadId: null,
  relatedShabadIds: [],
  message: null,
  groundedInRahao: false,
  groundedVerseId: null,
};

// Human labels for the live progress stage, shown beside the typing dots.
const AI_STAGE_LABELS: Record<string, string> = {
  searching: 'Searching Gurbani…',
  selecting_sources: 'Selecting shabads…',
  generating: 'Writing an answer…',
  rewriting: 'Refining the answer…',
  validating: 'Checking the answer…',
  checking_safety: 'Reviewing…',
  auditing: 'Finishing up…',
};

/** A human progress label for the current turn stage (e.g. "Searching Gurbani…"). */
export function aiTurnStageLabel(turn: KhalisAiTurnState | null): string {
  return (turn?.stage && AI_STAGE_LABELS[turn.stage]) || 'Asking Khalis AI…';
}

// A supporting search unit as it arrives on the terminal event: the grounding
// evidence for the answer, carrying the banidb verseId of the line it grounds.
interface SupportingUnit {
  evidenceId?: string;
  unitType?: string;
  startVerseId?: number;
}

// The banidb verseId the answer is grounded in, resolved from the grounding
// units' startVerseId. We prefer the unit(s) the answer actually cites (matched
// by evidenceId against the sentences' supportingLineIds), then prefer a Rahao
// unit — the refrain is the tightest ground — and otherwise take the first
// unit's start line. Returns null when no unit carries a verse id (an older
// backend), so the caller can fall back to its Rahao heuristic.
function groundedVerseId(
  units: SupportingUnit[],
  answer: { sentences?: Array<{ supportingLineIds?: string[] }> } | null | undefined,
): number | null {
  if (units.length === 0) return null;
  const citedIds = new Set(
    (answer?.sentences ?? []).flatMap((sentence) => sentence.supportingLineIds ?? []),
  );
  const cited = units.filter(
    (unit) => unit.evidenceId !== undefined && citedIds.has(unit.evidenceId),
  );
  const pool = cited.length > 0 ? cited : units;
  const chosen = pool.find((unit) => unit.unitType === 'rahao') ?? pool[0];
  return typeof chosen?.startVerseId === 'number' ? chosen.startVerseId : null;
}

// Runs a single Khalis AI turn and pushes live state to `onUpdate` as SSE events
// arrive (progress stage → sources → terminal), with ids mapped to banidb
// ShabadIDs. Resolves when the stream closes. Never throws — a failure/abort
// surfaces as a terminal 'error' state (aborts stay silent).
export async function runKhalisAiTurn(
  question: string,
  onUpdate: (state: KhalisAiTurnState) => void,
  signal?: AbortSignal,
): Promise<void> {
  let state: KhalisAiTurnState = { ...INITIAL, status: 'loading' };
  const emit = (patch: Partial<KhalisAiTurnState>) => {
    state = { ...state, ...patch };
    onUpdate(state);
  };
  emit({}); // announce the initial loading state

  try {
    await askTurn(
      question,
      (event: TurnEvent) => {
        if (event.type === 'progress') {
          emit({ stage: event.data.stage as TurnStage });
          return;
        }
        if (event.type === 'sources') {
          const selected = toBanidbShabadId(event.data.selectedShabadId);
          const related = (event.data.candidates as Array<{ shabadId: string }>)
            .map((candidate) => toBanidbShabadId(candidate.shabadId))
            .filter((id): id is string => id !== null && id !== selected);
          emit({
            selectedShabadId: selected ?? state.selectedShabadId,
            relatedShabadIds: related,
          });
          return;
        }
        if (event.type === 'terminal') {
          const { outcome } = event.data;
          if (outcome === 'answer_complete') {
            const units: SupportingUnit[] = Array.isArray(
              event.data.selectedShabad?.supportingSearchUnits,
            )
              ? event.data.selectedShabad.supportingSearchUnits
              : [];
            emit({
              status: 'answered',
              stage: null,
              answer: event.data.answer?.text ?? null,
              selectedShabadId:
                toBanidbShabadId(event.data.selectedShabad.shabadId) ??
                state.selectedShabadId,
              // Grounded in the Rahao line (vs the whole shabad) when any
              // supporting search unit is of type `rahao`.
              groundedInRahao: units.some((unit) => unit.unitType === 'rahao'),
              groundedVerseId: groundedVerseId(units, event.data.answer),
            });
          } else if (outcome === 'source_only') {
            emit({
              status: 'answered',
              stage: null,
              selectedShabadId:
                toBanidbShabadId(event.data.selectedShabadId) ??
                state.selectedShabadId,
              message: event.data.message ?? null,
            });
          } else if (outcome === 'no_match') {
            emit({ status: 'no_match', stage: null, message: event.data.message ?? null });
          } else if (outcome === 'refusal') {
            emit({ status: 'refused', stage: null });
          } else {
            emit({ status: 'error', stage: null });
          }
        }
      },
      signal,
    );
  } catch {
    if (!signal?.aborted) emit({ status: 'error', stage: null });
  }
}

// One question + its live turn state, as one entry in the conversation thread.
export interface ConversationTurn extends KhalisAiTurnState {
  id: string;
  question: string;
}

export interface KhalisAiConversation {
  turns: ConversationTurn[];
  /** Latest turn — drives the main reading pane + the answer mirror. */
  currentTurn: ConversationTurn | null;
  /** True once the persisted thread has been read from localStorage. Consumers
   *  that seed the chat (e.g. from a URL) must wait for this so they don't run
   *  before the stored thread is restored. */
  hydrated: boolean;
  /** Append a follow-up to the current chat (reuses the session so the backend
   *  threads conversation context across turns). */
  ask: (question: string) => void;
  /** Begin a fresh chat: drop the backend session and replace the thread. */
  start: (question: string) => void;
  /** Clear the thread and drop the session. */
  reset: () => void;
}

function conversationTurnId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const CONVERSATION_STORAGE_KEY = 'khalis-ai:conversation';

function isTerminalStatus(status: KhalisAiStatus): boolean {
  return (
    status === 'answered' ||
    status === 'no_match' ||
    status === 'refused' ||
    status === 'error'
  );
}

function loadStoredTurns(): ConversationTurn[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(CONVERSATION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ConversationTurn[];
    if (!Array.isArray(parsed)) return [];
    // Keep only turns that reached a terminal state before the page unloaded —
    // a half-streamed 'loading' turn would show a stuck typing bubble on reload.
    return parsed.filter(
      (t) => t && typeof t.id === 'string' && isTerminalStatus(t.status),
    );
  } catch {
    return [];
  }
}

function persistTurns(turns: ConversationTurn[]): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(CONVERSATION_STORAGE_KEY, JSON.stringify(turns));
  } catch {
    // Ignore storage failures (private mode / quota).
  }
}

// Manages a Khalis AI chat as a growing thread of turns. `ask` appends a
// follow-up within the same session; `start` begins a new chat (new session).
export function useKhalisAiConversation(): KhalisAiConversation {
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [hydrated, setHydrated] = useState(false);
  // One controller per in-flight turn (keyed by id) so a new follow-up never
  // aborts an earlier turn that is still streaming.
  const controllersRef = useRef<Map<string, AbortController>>(new Map());

  // Restore the persisted thread once on mount (in an effect, not a lazy
  // initializer, so server and client first render the same empty thread).
  useEffect(() => {
    const stored = loadStoredTurns();
    if (stored.length) setTurns(stored);
    setHydrated(true);
  }, []);

  // Persist settled turns whenever they change — but skip the initial
  // pre-hydration commit (it would clobber storage with the empty starting
  // state). Only terminal turns are stored (a mid-stream 'loading' turn is
  // dropped on load anyway), and a signature guard skips redundant writes so
  // rapid SSE progress events don't each rewrite the whole thread.
  const skipPersistRef = useRef(true);
  const lastPersistedRef = useRef<string | null>(null);
  useEffect(() => {
    if (skipPersistRef.current) {
      skipPersistRef.current = false;
      return;
    }
    const settled = turns.filter((t) => isTerminalStatus(t.status));
    const serialized = JSON.stringify(settled);
    if (serialized === lastPersistedRef.current) return;
    lastPersistedRef.current = serialized;
    persistTurns(settled);
  }, [turns]);

  const runFor = useCallback((id: string, question: string) => {
    const controller = new AbortController();
    controllersRef.current.set(id, controller);
    void runKhalisAiTurn(
      question,
      (state) => {
        setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, ...state } : t)));
      },
      controller.signal,
    ).finally(() => {
      controllersRef.current.delete(id);
    });
  }, []);

  const abortAll = useCallback(() => {
    controllersRef.current.forEach((controller) => controller.abort());
    controllersRef.current.clear();
  }, []);

  const ask = useCallback(
    (question: string) => {
      const q = question.trim();
      if (!q) return;
      const id = conversationTurnId();
      setTurns((prev) => [...prev, { id, question: q, ...INITIAL, status: 'loading' }]);
      runFor(id, q);
    },
    [runFor],
  );

  const start = useCallback(
    (question: string) => {
      abortAll();
      resetKhalisAiSession();
      const q = question.trim();
      if (!q) {
        setTurns([]);
        return;
      }
      const id = conversationTurnId();
      setTurns([{ id, question: q, ...INITIAL, status: 'loading' }]);
      runFor(id, q);
    },
    [abortAll, runFor],
  );

  const reset = useCallback(() => {
    abortAll();
    resetKhalisAiSession();
    setTurns([]);
  }, [abortAll]);

  const currentTurn = turns.length > 0 ? turns[turns.length - 1] : null;

  return { turns, currentTurn, hydrated, ask, start, reset };
}
