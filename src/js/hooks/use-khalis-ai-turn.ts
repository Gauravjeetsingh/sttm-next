import { useState, useCallback, useEffect, useRef } from 'react';
import { askTurn, regenerateTurn, resetKhalisAiSession, TurnEvent, TurnStage, KhalisAiQuotaError, type QuotaInfo } from '@/util/khalis-ai-api';
import { useUserRole, servesNewAi } from './use-user-role';
import { banidbVerseIdFromEvidenceId, toBanidbShabadId, toKhalisShabadId } from '@/util/khalis-ai-ids';
import { runLegacyKhalisAiTurn, runLegacyKhalisAiRegeneration } from './use-legacy-khalis-ai-turn';
import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';

// USE_LEGACY_CHATBOT swaps the request backend from the newer streaming service
// to the older gurbanichatbot.sikhitothemax.org search+rephrase API — same UI,
// same ConversationTurn shape, different source for the data (see
// use-legacy-khalis-ai-turn.ts). It lives with servesNewAi in use-user-role.ts
// so the routing rule has one home.

export type KhalisAiStatus =
  | 'idle'
  | 'loading'
  | 'answered'
  | 'no_match'
  | 'refused'
  | 'error'
  // Legacy "please log in" turn. The old client-side free-question gate that
  // produced it has been removed — the daily limit is now enforced server-side
  // (see 'rate_limited' below). Retained so a persisted/in-flight turn with this
  // status still renders and is cleared once logged in (see the effect below).
  | 'login_required'
  // The daily question limit was hit (server-side, HTTP 429). `quota` carries the
  // limit + reset time for the UI. Not persisted (see isTerminalStatus).
  | 'rate_limited';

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
  // banidb verseId of the answer verse the AI used, from the backend's
  // answerVerses. The reading pane highlights it; null when none was supplied.
  groundedVerseId: number | null;
  // Backend turn identity + version — needed to regenerate this turn grounded in
  // a different shabad (optimistic concurrency uses the version).
  turnId: string | null;
  turnVersion: number | null;
  // Legacy-backend-only bookkeeping (unset when USE_LEGACY_CHATBOT is false):
  // the banidb VerseID used to ground each candidate ShabadID from the original
  // search, and the full ordered candidate list — both needed to regenerate the
  // answer grounded in a different one of this turn's own related shabads,
  // since the legacy backend has no server-side turn/session to ask again.
  legacyVerseIds?: Record<string, string>;
  legacyAllShabadIds?: string[];
  // New-backend equivalent of legacyVerseIds: the banidb VerseID to highlight for
  // each related (candidate) ShabadID — from the sources event's per-candidate
  // answerVerse. Lets a related-shabad card show the verse the AI actually
  // matched instead of the shabad's first line.
  relatedVerseIds?: Record<string, string>;
  // Daily-limit snapshot from the server (x-quota-* headers): set on every turn
  // when present, and carries the limit/reset when status is 'rate_limited'.
  quota?: QuotaInfo | null;
}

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

// An answer verse as it arrives on the terminal event: the backend-selected
// line(s) the answer is grounded in, whose evidenceId carries the banidb VerseID.
interface AnswerVerse {
  evidenceId?: string;
}

// The banidb verseId of the primary answer verse the AI used, from the backend's
// answerVerses (evidence ids of the form `…:verse:<banidbVerseID>`). Takes the
// first entry that carries a verse id; null when none do (e.g. an older backend
// that does not emit answerVerses).
function answerVerseId(answerVerses: AnswerVerse[] | undefined): number | null {
  if (!Array.isArray(answerVerses)) return null;
  for (const verse of answerVerses) {
    const id = verse.evidenceId
      ? banidbVerseIdFromEvidenceId(verse.evidenceId)
      : null;
    if (id !== null) return Number(id);
  }
  return null;
}

// Translate one streamed Turn event into a state patch. Shared by the initial
// ask (runKhalisAiTurn) and by regeneration (runKhalisAiRegeneration) — both
// stream the same event shapes (progress → sources → terminal).
function applyTurnEvent(
  event: TurnEvent,
  emit: (patch: Partial<KhalisAiTurnState>) => void,
  getState: () => KhalisAiTurnState,
): void {
  if (event.type === 'progress') {
    emit({ stage: event.data.stage as TurnStage });
    return;
  }
  if (event.type === 'sources') {
    const selected = toBanidbShabadId(event.data.selectedShabadId);
    const candidates = event.data.candidates as Array<{
      shabadId: string;
      answerVerse?: { evidenceId?: string };
    }>;
    // One pass over the candidates builds both the related ShabadID list and the
    // ShabadID → matched-VerseID map (from each candidate's answerVerse
    // evidenceId) that lets a related card highlight the verse the AI matched
    // instead of the shabad's first line.
    const related: string[] = [];
    const relatedVerseIds: Record<string, string> = {};
    for (const candidate of candidates) {
      const shabadId = toBanidbShabadId(candidate.shabadId);
      if (shabadId === null) continue;
      if (shabadId !== selected) related.push(shabadId);
      const verseId = candidate.answerVerse?.evidenceId
        ? banidbVerseIdFromEvidenceId(candidate.answerVerse.evidenceId)
        : null;
      if (verseId !== null) relatedVerseIds[shabadId] = verseId;
    }
    emit({
      selectedShabadId: selected ?? getState().selectedShabadId,
      relatedShabadIds: related,
      relatedVerseIds,
    });
    return;
  }
  if (event.type === 'terminal') {
    // Capture the backend turn identity/version (present on every terminal
    // outcome) so this turn can later be regenerated.
    emit({
      turnId: event.data.turnId ?? getState().turnId,
      turnVersion: event.data.turnVersion ?? getState().turnVersion,
    });
    const { outcome } = event.data;
    if (outcome === 'answer_complete') {
      emit({
        status: 'answered',
        stage: null,
        answer: event.data.answer?.text ?? null,
        selectedShabadId:
          toBanidbShabadId(event.data.selectedShabad.shabadId) ??
          getState().selectedShabadId,
        groundedVerseId: answerVerseId(
          event.data.answerVerses as AnswerVerse[] | undefined,
        ),
      });
    } else if (outcome === 'source_only') {
      emit({
        status: 'answered',
        stage: null,
        selectedShabadId:
          toBanidbShabadId(event.data.selectedShabadId) ??
          getState().selectedShabadId,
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
      (event: TurnEvent) => applyTurnEvent(event, emit, () => state),
      signal,
      (quota: QuotaInfo) => emit({ quota }),
    );
  } catch (err) {
    if (signal?.aborted) return;
    if (err instanceof KhalisAiQuotaError) {
      emit({ status: 'rate_limited', stage: null, quota: err.quota });
    } else {
      emit({ status: 'error', stage: null });
    }
  }
}

// Regenerates an existing backend turn grounded in `selectedShabadId` (a Khalis
// `sttm:shabad:<N>` id), streaming live state to `onUpdate` exactly like a fresh
// turn. Keeps the backend turnId; the version bumps. Never throws — a failure
// surfaces as 'error' (aborts stay silent).
export async function runKhalisAiRegeneration(
  turnId: string,
  expectedTurnVersion: number,
  selectedShabadId: string,
  onUpdate: (state: KhalisAiTurnState) => void,
  signal?: AbortSignal,
): Promise<void> {
  let state: KhalisAiTurnState = {
    ...INITIAL,
    status: 'loading',
    turnId,
    turnVersion: expectedTurnVersion,
  };
  const emit = (patch: Partial<KhalisAiTurnState>) => {
    state = { ...state, ...patch };
    onUpdate(state);
  };
  emit({}); // announce the initial loading state

  try {
    await regenerateTurn(
      turnId,
      expectedTurnVersion,
      selectedShabadId,
      (event: TurnEvent) => applyTurnEvent(event, emit, () => state),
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
  /** Re-ground an existing turn's answer in a different (user-chosen) shabad,
   *  by its banidb ShabadID. Updates that turn in place. No-op if the turn is
   *  unsettled, already grounded there, or its backend identity is unknown. */
  regenerate: (turnId: string, banidbShabadId: string) => void;
}

function conversationTurnId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const CONVERSATION_STORAGE_KEY = 'khalis-ai:conversation';
// The login state ('in'/'out') the persisted thread belongs to. Legacy AI
// (logged out) and the newer AI (logged in) produce structurally different
// turns and must never share a thread, so on hydration a stored thread whose
// stamp no longer matches the current login is cleared instead of restored
// (see loadStoredTurns' caller). Both login and logout redirect through SSO
// (a full reload), so this hydration-time check is what catches them.
const CONVERSATION_AUTH_KEY = 'khalis-ai:conversation-auth';

// Synchronous snapshot of whether this page load is authenticated — the same
// signal useGetUser keys on (a token in localStorage, or the ?token= the SSO
// callback carries before Layout persists it). Deliberately NOT derived from
// the resolved `user`, so it's stable from first paint and unaffected by the
// async /user fetch.
function currentAuthStamp(): 'in' | 'out' {
  try {
    if (typeof window === 'undefined') return 'out';
    const stored = window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
    const queryToken = new URLSearchParams(window.location.search).get('token');
    return stored || queryToken ? 'in' : 'out';
  } catch {
    return 'out';
  }
}

// Set once a logged-out visitor has spent their single free question. Persisted
// (separately from the thread, which drops login_required turns) so reloading
// the page can't hand out another free question.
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
    // Stamp the login state this thread belongs to so the next load can tell a
    // reload apart from a login/logout (both of which reload the page).
    window.localStorage.setItem(CONVERSATION_AUTH_KEY, currentAuthStamp());
  } catch {
    // Ignore storage failures (private mode / quota).
  }
}

// Manages a Khalis AI chat as a growing thread of turns. `ask` appends a
// follow-up within the same session; `start` begins a new chat (new session).
// The daily question limit (5/day logged in, 1/day anonymous) is enforced
// server-side (see khalis-ai-quota); a rejected turn comes back as a
// 'rate_limited' turn with a sign-in nudge. `isLoggedIn` is retained only to
// clear a stale login-prompt turn if one is ever present when auth resolves.
export function useKhalisAiConversation(isLoggedIn: boolean): KhalisAiConversation {
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [hydrated, setHydrated] = useState(false);
  // One controller per in-flight turn (keyed by id) so a new follow-up never
  // aborts an earlier turn that is still streaming.
  const controllersRef = useRef<Map<string, AbortController>>(new Map());

  // Restore the persisted thread once on mount (in an effect, not a lazy
  // initializer, so server and client first render the same empty thread).
  //
  // Clear-on-login/logout: if the stored thread's auth stamp no longer matches
  // this load's login state, the visitor logged in or out since it was saved —
  // legacy-AI and new-AI turns must not mix, so drop the thread (and the backend
  // session) instead of restoring it. A thread with no stamp (saved before this
  // existed) is grandfathered in and re-stamped, so a deploy doesn't wipe it;
  // its next real login/logout then clears it.
  useEffect(() => {
    const stored = loadStoredTurns();
    let storedStamp: string | null = null;
    try {
      storedStamp = window.localStorage.getItem(CONVERSATION_AUTH_KEY);
    } catch {
      storedStamp = null;
    }
    const authChanged = storedStamp !== null && storedStamp !== currentAuthStamp();
    if (authChanged) {
      resetKhalisAiSession();
      persistTurns([]); // clears the stored thread and re-stamps the new login
    } else {
      if (stored.length) setTurns(stored);
      // Ensure the stamp reflects this login even for a grandfathered thread.
      try {
        window.localStorage.setItem(CONVERSATION_AUTH_KEY, currentAuthStamp());
      } catch {
        // ignore storage failures
      }
    }
    setHydrated(true);
  }, []);

  // Clear any login-prompt turn once the asker is logged in — it isn't
  // replayed, just removed, so the composer is ready for them to ask again.
  // Mainly matters for a token that's already present but whose /user fetch
  // hadn't resolved yet when they asked (isLoggedIn briefly false, then true
  // within the same mount); a real login always redirects through SSO, so it
  // reloads the page and there's nothing lingering to clear in that case.
  useEffect(() => {
    if (!isLoggedIn) return;
    setTurns((prev) => prev.filter((t) => t.status !== 'login_required'));
  }, [isLoggedIn]);

  // Which AI serves a turn: logged-in testers get the new AI, everyone else the
  // legacy AI (USE_LEGACY_CHATBOT forces legacy for all as a global override).
  // A ref so runFor/regenerate read the latest without being recreated. A turn
  // asked before the role resolves is held (see runFor/the flush effect) rather
  // than routed on the not-yet-known default, so a tester's first question after
  // login doesn't wrongly hit the legacy AI.
  const { isTester, resolved: roleResolved } = useUserRole();
  const useNewAiRef = useRef(false);
  useNewAiRef.current = servesNewAi(isLoggedIn, isTester);
  // A turn asked before the role resolves is held (see runFor) and fired once it
  // does, so a logged-in tester's FIRST question routes to the new AI instead of
  // racing ahead on the not-yet-resolved legacy default. Only one turn can be
  // pending (the composer shows 'loading' until it settles). `resolved` is true
  // immediately for logged-out users, and after the /roles fetch settles (success
  // OR error — error falls back to the safe legacy default) for logged-in ones.
  const roleResolvedRef = useRef(roleResolved);
  roleResolvedRef.current = roleResolved;
  const pendingTurnRef = useRef<{ id: string; question: string } | null>(null);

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
    // Wait until we know whether this user is a tester; otherwise the very first
    // turn routes on the not-yet-resolved (false) default and hits the legacy AI
    // even for whitelisted testers. The turn is already showing as 'loading';
    // the effect below flushes the queue once the role resolves.
    if (!roleResolvedRef.current) {
      pendingTurnRef.current = { id, question };
      return;
    }
    const controller = new AbortController();
    controllersRef.current.set(id, controller);
    const run = useNewAiRef.current ? runKhalisAiTurn : runLegacyKhalisAiTurn;
    void run(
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
    pendingTurnRef.current = null;
    controllersRef.current.forEach((controller) => controller.abort());
    controllersRef.current.clear();
  }, []);

  // Once the tester role resolves, fire the turn that was asked before we knew the
  // routing (the first question right after login) with the correct backend.
  useEffect(() => {
    if (!roleResolved || !pendingTurnRef.current) return;
    const { id, question } = pendingTurnRef.current;
    pendingTurnRef.current = null;
    runFor(id, question);
  }, [roleResolved, runFor]);

  const ask = useCallback(
    (question: string) => {
      const q = question.trim();
      if (!q) return;
      const id = conversationTurnId();
      // The daily question limit is enforced server-side (see khalis-ai-quota);
      // the client just sends the turn and renders the 'rate_limited' notice if
      // the server rejects it.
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

  // Latest turns, readable inside the (unmemoized-on-turns) regenerate callback
  // without staleness.
  const turnsRef = useRef(turns);
  turnsRef.current = turns;

  const regenerate = useCallback((turnLocalId: string, banidbShabadId: string) => {
    const turn = turnsRef.current.find((t) => t.id === turnLocalId);
    // Need a settled turn with a known backend identity to regenerate.
    if (!turn || turn.turnId === null || turn.turnVersion === null) return;
    if (turn.status === 'loading') return;
    // Already grounded in this shabad — nothing to do.
    if (turn.status === 'answered' && turn.selectedShabadId === banidbShabadId) return;

    controllersRef.current.get(turnLocalId)?.abort();
    const controller = new AbortController();
    controllersRef.current.set(turnLocalId, controller);

    if (!useNewAiRef.current) {
      // Grounded only in this turn's own original candidates — the legacy
      // backend has no server-side turn to ask for a different shabad.
      const verseId = turn.legacyVerseIds?.[banidbShabadId];
      if (!verseId) return;
      void runLegacyKhalisAiRegeneration(
        turn.question,
        banidbShabadId,
        verseId,
        (turn.legacyAllShabadIds ?? []).filter((id) => id !== banidbShabadId),
        turn.legacyVerseIds ?? {},
        turn.legacyAllShabadIds ?? [],
        (state) => {
          setTurns((prev) => prev.map((t) => (t.id === turnLocalId ? { ...t, ...state } : t)));
        },
        controller.signal,
      ).finally(() => {
        controllersRef.current.delete(turnLocalId);
      });
      return;
    }

    void runKhalisAiRegeneration(
      turn.turnId,
      turn.turnVersion,
      toKhalisShabadId(banidbShabadId),
      (state) => {
        setTurns((prev) => prev.map((t) => (t.id === turnLocalId ? { ...t, ...state } : t)));
      },
      controller.signal,
    ).finally(() => {
      controllersRef.current.delete(turnLocalId);
    });
  }, []);

  const currentTurn = turns.length > 0 ? turns[turns.length - 1] : null;

  return { turns, currentTurn, hydrated, ask, start, reset, regenerate };
}
