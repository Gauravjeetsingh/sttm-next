import { useEffect, useState } from 'react';

import { REWRITE_PHASE_AFTER_MS } from '@/util/ai-thinking';

/**
 * How long the current run of a turn stage has been going, for phasing its
 * label (see `liveStageLabel` / `runningStepLabel`). Coarse by design: it
 * reports 0 until the phase boundary passes and the boundary after, since
 * that is the only moment the label changes.
 *
 * `runKey` identifies the particular run of the stage — it changes whenever a
 * new progress event arrives — so the clock restarts on every step rather
 * than carrying over from the last one. Timed from the client's receipt of
 * the event, not the server's `emittedAt`, so clock skew cannot skip a phase.
 */
export function useStageElapsed(runKey: string | null): number {
  const [late, setLate] = useState(false);

  useEffect(() => {
    setLate(false);
    if (runKey === null) return undefined;
    const timer = window.setTimeout(() => setLate(true), REWRITE_PHASE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [runKey]);

  return late ? REWRITE_PHASE_AFTER_MS : 0;
}
