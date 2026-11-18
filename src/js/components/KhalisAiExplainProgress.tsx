import React from 'react';

import { useStageElapsed } from '@/hooks/use-stage-elapsed';
import { explainStageLabel } from '@/util/explain-progress';

interface KhalisAiExplainProgressProps {
  className?: string;
  /** A fixed status in place of the paced explain stages, for another
   *  command that streams no progress (/find). */
  label?: string;
}

/**
 * The status of an explain turn while its explanation is written: bouncing
 * dots beside a label naming the part of the article being worked on, paced
 * on the client (see `explain-progress`) since the explain endpoint streams
 * no progress of its own. Dressed as the running state of `KhalisAiThinking`
 * so an explain turn reads the same as a question while it waits; unlike that
 * trail there is nothing to open and nothing to keep once the answer lands,
 * so it is rendered only while the turn runs.
 */
export const KhalisAiExplainProgress: React.FC<KhalisAiExplainProgressProps> = ({
  className,
  label,
}) => {
  // One run per mount: the clock starts when the wait does, and a retry
  // remounts it.
  const elapsedMs = useStageElapsed('explain');

  const classes = ['khalis-ai-thinking', 'khalis-ai-thinking--running', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <div className="khalis-ai-thinking__summary">
        <span className="khalis-ai-thinking__dots" aria-hidden="true">
          <span className="khalis-ai-thinking__dot" />
          <span className="khalis-ai-thinking__dot" />
          <span className="khalis-ai-thinking__dot" />
        </span>
        {/* A live region, so a screen reader hears the label move on. */}
        <span className="khalis-ai-thinking__status" role="status">
          {label ?? explainStageLabel(elapsedMs)}
        </span>
      </div>
    </div>
  );
};
