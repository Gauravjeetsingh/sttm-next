// The explain endpoint answers in one response and streams no progress (see
// explain-api), so the wait is paced on the client instead: a walk through the
// parts of the explanation being written — the sections of ShabadExplanation,
// in the order the article presents them — each held for a while before the
// label moves on, and the last held until the explanation lands. Paced so a
// quick explanation still shows the first couple, and a slow one is seen to be
// working through the article rather than stuck.

export interface ExplainPhase {
  /** Shown from this long into the wait. */
  afterMs: number;
  label: string;
}

export const EXPLAIN_PHASES: readonly ExplainPhase[] = [
  { afterMs: 0, label: 'Reading the Shabad alongside the teeka…' },
  { afterMs: 6_000, label: 'Drawing out the teaching…' },
  { afterMs: 14_000, label: 'Explaining it passage by passage…' },
  { afterMs: 24_000, label: 'Gathering key terms and one thought to carry…' },
];

/** The label for an explanation still being written, this long into the wait. */
export function explainStageLabel(elapsedMs: number): string {
  let label = EXPLAIN_PHASES[0].label;
  for (const phase of EXPLAIN_PHASES) {
    if (elapsedMs >= phase.afterMs) label = phase.label;
  }
  return label;
}
