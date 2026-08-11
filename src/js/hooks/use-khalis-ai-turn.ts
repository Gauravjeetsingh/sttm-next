import { useState, useEffect } from 'react';
import { askTurn, TurnEvent, TurnStage } from '@/util/khalis-ai-api';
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
}

const INITIAL: KhalisAiTurnState = {
  status: 'idle',
  stage: null,
  answer: null,
  selectedShabadId: null,
  relatedShabadIds: [],
  message: null,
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

// Runs a single Khalis AI turn for `question` and exposes its live state
// (progress stage + terminal result, with ids mapped to banidb ShabadIDs).
// Re-runs when the question changes; aborts the in-flight turn on change/unmount.
export function useKhalisAiTurn(question: string | null): KhalisAiTurnState {
  const [state, setState] = useState<KhalisAiTurnState>(INITIAL);

  useEffect(() => {
    const q = question?.trim();
    if (!q) {
      setState(INITIAL);
      return undefined;
    }

    const controller = new AbortController();
    setState({ ...INITIAL, status: 'loading' });

    askTurn(
      q,
      (event: TurnEvent) => {
        if (event.type === 'progress') {
          setState((prev) => ({ ...prev, stage: event.data.stage as TurnStage }));
          return;
        }
        if (event.type === 'sources') {
          const selected = toBanidbShabadId(event.data.selectedShabadId);
          const related = (event.data.candidates as Array<{ shabadId: string }>)
            .map((candidate) => toBanidbShabadId(candidate.shabadId))
            .filter((id): id is string => id !== null && id !== selected);
          setState((prev) => ({
            ...prev,
            selectedShabadId: selected ?? prev.selectedShabadId,
            relatedShabadIds: related,
          }));
          return;
        }
        if (event.type === 'terminal') {
          const { outcome } = event.data;
          if (outcome === 'answer_complete') {
            setState((prev) => ({
              ...prev,
              status: 'answered',
              stage: null,
              answer: event.data.answer?.text ?? null,
              selectedShabadId:
                toBanidbShabadId(event.data.selectedShabad.shabadId) ??
                prev.selectedShabadId,
            }));
          } else if (outcome === 'source_only') {
            setState((prev) => ({
              ...prev,
              status: 'answered',
              stage: null,
              selectedShabadId:
                toBanidbShabadId(event.data.selectedShabadId) ??
                prev.selectedShabadId,
              message: event.data.message ?? null,
            }));
          } else if (outcome === 'no_match') {
            setState((prev) => ({
              ...prev,
              status: 'no_match',
              stage: null,
              message: event.data.message ?? null,
            }));
          } else if (outcome === 'refusal') {
            setState((prev) => ({ ...prev, status: 'refused', stage: null }));
          } else {
            setState((prev) => ({ ...prev, status: 'error', stage: null }));
          }
        }
      },
      controller.signal,
    ).catch(() => {
      if (!controller.signal.aborted) {
        setState((prev) => ({ ...prev, status: 'error', stage: null }));
      }
    });

    return () => controller.abort();
  }, [question]);

  return state;
}
