import React from 'react';

import { useStageElapsed } from '@/hooks/use-stage-elapsed';
import {
  formatStepDuration,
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
 * The trail of passes a Khalis AI turn took, as a collapsed disclosure under
 * the answer — each step naming what that pass decided rather than just which
 * phase ran. Built from the backend's `progress` events (see `ai-thinking`),
 * and rendered both while the turn streams (the trail grows as it goes) and
 * after it settles, so an answer can be read back against how it was reached.
 *
 * Collapsed by default: it is there for the reader who wants to check the
 * working, not something the answer has to be read past.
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

  if (!steps?.length) return null;

  return (
    <details className={`khalis-ai-thinking${className ? ` ${className}` : ''}`}>
      <summary className="khalis-ai-thinking__summary">
        {/* Present tense while the answer is still on its way: there is no
            answer yet to have been reached. */}
        {turnRunning ? 'Thinking…' : 'How this answer was reached'}
        <span className="khalis-ai-thinking__count">
          {steps.length === 1 ? '1 step' : `${steps.length} steps`}
        </span>
      </summary>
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
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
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
