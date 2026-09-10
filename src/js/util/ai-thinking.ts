import type { TurnEvent, TurnProgressDetail, TurnStage } from '@/util/khalis-ai-api';

// One pass the backend took while working a turn, as the reader sees it. The
// backend publishes these as `progress` events carrying a `detail` describing
// what the pass decided (see TurnProgressDetail); this turns the stream of them
// into an append-only record that outlives the turn, so the answer can be read
// back against how it was reached.
export interface ThinkingStep {
  detail: TurnProgressDetail | null;
  // Filled once the following event arrives, from the gap between timestamps.
  durationMs: number | null;
  emittedAt: string | null;
  label: string;
  stage: TurnStage;
}

// Human labels for a turn stage, shown beside the typing dots and as the title
// of each step in the thinking trail.
export const AI_STAGE_LABELS: Record<string, string> = {
  searching: 'Searching Gurbani…',
  selecting_sources: 'Selecting shabads…',
  generating: 'Writing an answer…',
  rewriting: 'Refining the answer…',
  validating: 'Checking the answer…',
  checking_safety: 'Reviewing…',
  auditing: 'Finishing up…',
};

// Reads as reasoning rather than telemetry: each line says what the pass
// decided, in the reader's terms. Order is fixed rather than following the
// detail object, so every step's lines read in the same sequence.
export function thinkingDetailLines(detail: TurnProgressDetail | null): string[] {
  if (!detail) return [];
  const lines: string[] = [];
  // First, because it reframes everything below it: nothing was recomputed.
  if (detail.source === 'cached') lines.push('Reused from an identical earlier search');
  if (detail.canonicalQuestion) lines.push(`Searched on: ${detail.canonicalQuestion}`);
  if (detail.concepts?.length) lines.push(`Concepts: ${detail.concepts.join(', ')}`);
  if (detail.facets?.length) lines.push(`Angles searched: ${detail.facets.join(', ')}`);
  if (detail.intent) lines.push(`Read as a ${detail.intent} question`);
  if (detail.neededRegister) lines.push(`Tone called for: ${detail.neededRegister}`);
  if (detail.candidateCount !== undefined) {
    lines.push(
      detail.candidateCount === 1
        ? '1 Shabad considered'
        : `${detail.candidateCount} Shabads considered`,
    );
  }
  if (detail.sentenceCount !== undefined) {
    lines.push(
      detail.sentenceCount === 1
        ? '1 sentence checked against the translation'
        : `${detail.sentenceCount} sentences checked against the translation`,
    );
  }
  if (detail.focusAlignment) lines.push(`Focus verse: ${detail.focusAlignment}`);
  return lines;
}

function thinkingLabel(stage: TurnStage, detail: TurnProgressDetail | null): string {
  // The trailing ellipsis belongs to the live "in progress" label; a step in
  // the record has already happened.
  const label = (AI_STAGE_LABELS[stage] ?? stage).replace('…', '');
  const attempt = detail?.attempt ?? 1;
  // A second pass means the first was rejected, which is the part worth seeing.
  return attempt > 1 ? `${label} (retry ${attempt})` : label;
}

// A step's duration is the gap until the next event, so it is closed out when
// the following one arrives — or when the turn reaches its terminal. Returns
// the same array when there is nothing to close, so React sees no new state.
export function closeLastThinkingStep(
  steps: ThinkingStep[],
  emittedAt: string | undefined,
): ThinkingStep[] {
  const last = steps[steps.length - 1];
  if (last === undefined || last.durationMs !== null) return steps;
  const elapsed =
    last.emittedAt && emittedAt ? Date.parse(emittedAt) - Date.parse(last.emittedAt) : NaN;
  return [
    ...steps.slice(0, -1),
    { ...last, durationMs: Number.isFinite(elapsed) && elapsed >= 0 ? elapsed : null },
  ];
}

// Closes the running step and appends the one this progress event announces.
export function appendThinkingStep(steps: ThinkingStep[], event: TurnEvent): ThinkingStep[] {
  const detail = (event.data?.detail as TurnProgressDetail | undefined) ?? null;
  const stage = event.data?.stage as TurnStage;
  return [
    ...closeLastThinkingStep(steps, event.emittedAt),
    {
      detail,
      durationMs: null,
      emittedAt: event.emittedAt ?? null,
      label: thinkingLabel(stage, detail),
      stage,
    },
  ];
}

// Null below 10ms — a duration that small is noise, and printing "3ms" invites
// the reader to compare numbers that don't mean anything.
export function formatStepDuration(durationMs: number | null): string | null {
  if (durationMs === null || durationMs < 10) return null;
  return durationMs < 1_000 ? `${durationMs}ms` : `${(durationMs / 1_000).toFixed(1)}s`;
}
