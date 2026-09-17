import React from 'react';

import { useStageElapsed } from '@/hooks/use-stage-elapsed';
import {
  formatStepDuration,
  liveStageLabel,
  runningStepLabel,
  thinkingDetailLines,
  type ThinkingStep,
} from '@/util/ai-thinking';

interface KhalisAiThinkingProps {
  steps: ThinkingStep[] | undefined;
  /** True while the turn is still streaming — before its answer has landed. */
  running?: boolean;
  className?: string;
}

/**
 * The status of a Khalis AI turn and the trail of passes it took, as one
 * disclosure under the answer: while the turn runs, bouncing dots beside a
 * label naming the current stage — "Searching Gurbani (2 of 3)…" — which
 * settles to "How this answer was reached" (dots gone) once the answer lands. Opening it
 * lists each pass, naming what that pass decided rather than just which phase
 * ran. Built from the backend's `progress` events (see `ai-thinking`).
 *
 * Shown from the moment the turn starts (with nothing to open until the first
 * progress event) so a long turn reads as progress rather than a stall, and
 * kept after it settles, collapsed, so an answer can be read back against how
 * it was reached without having to be read past.
 */
export const KhalisAiThinking: React.FC<KhalisAiThinkingProps> = ({
  steps,
  running: turnRunning = false,
  className,
}) => {
  // The newest step is the one still running (until something closes it), and
  // its title is the live label rather than the recorded one — present tense,
  // following the phase of the stage, so a long rewrite pass moves on to
  // "Deciding what to search for" instead of sitting on its opening line.
  const last = steps?.[steps.length - 1];
  const running = last !== undefined && last.durationMs === null ? last : null;
  const elapsedMs = useStageElapsed(
    running ? `${running.stage}-${running.emittedAt ?? ''}-${steps?.length ?? 0}` : null,
  );

  if (!steps?.length && !turnRunning) return null;

  const classes = [
    'khalis-ai-thinking',
    turnRunning && 'khalis-ai-thinking--running',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // Present tense while the answer is still on its way: there is no answer
  // yet to have been reached. Before the first progress event the stage is
  // unknown, and the label says only that the question has been asked.
  const status = turnRunning
    ? liveStageLabel(running?.stage ?? null, elapsedMs, running?.detail ?? null)
    : 'How this answer was reached';

  const summary = (
    <>
      {/* Only while running: still dots beside a settled answer would read as
          something still loading. */}
      {turnRunning && (
        <span className="khalis-ai-thinking__dots" aria-hidden="true">
          <span className="khalis-ai-thinking__dot" />
          <span className="khalis-ai-thinking__dot" />
          <span className="khalis-ai-thinking__dot" />
        </span>
      )}
      {/* A live region, so a screen reader hears the stage move on. */}
      <span className="khalis-ai-thinking__status" role="status">
        {status}
      </span>
      {!turnRunning && (
        <span className="khalis-ai-thinking__count">
          {steps!.length === 1 ? '1 step' : `${steps!.length} steps`}
        </span>
      )}
    </>
  );

  // Nothing to open yet: the status row alone.
  if (!steps?.length) {
    return (
      <div className={classes}>
        <div className="khalis-ai-thinking__summary">{summary}</div>
      </div>
    );
  }

  return (
    <details className={classes}>
      <summary className="khalis-ai-thinking__summary">{summary}</summary>
      <ol className="khalis-ai-thinking__steps">
        {steps.map((step, index) => {
          const lines = thinkingDetailLines(step.detail);
          const duration = formatStepDuration(step.durationMs);
          return (
            // A stage can run more than once in a turn (a rejected pass is
            // retried), so neither the stage nor its timestamp is unique on
            // its own — the index is what keeps the pair apart.
            <li key={`${step.stage}-${step.emittedAt ?? ''}-${index}`} className="khalis-ai-thinking__step">
              <p className="khalis-ai-thinking__label">
                {step === running ? runningStepLabel(step, elapsedMs) : step.label}
                {duration && <span className="khalis-ai-thinking__duration">{duration}</span>}
              </p>
              {lines.length > 0 && (
                <ul className="khalis-ai-thinking__detail">
                  {lines.map((line, lineIndex) => (
                    // Two phrasings can read the same; the index keeps them apart.
                    <li key={`${lineIndex}-${line}`}>{line}</li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </details>
  );
};
