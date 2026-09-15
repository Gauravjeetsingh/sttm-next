import { useEffect, useState } from 'react';

import { STAGE_TICK_MS } from '@/util/ai-thinking';

// No live label changes past this point (the longest walk is eight retrieval
// queries at two seconds each), so the clock stops rather than re-rendering
// a stalled turn every second for nothing.
const STAGE_CLOCK_LIMIT_MS = 30_000;

/**
 * How long the current run of a turn stage has been going, for phasing its
 * label (see `liveStageLabel` / `runningStepLabel`). Coarse by design: it
 * advances once a tick (`STAGE_TICK_MS`), which every phase boundary is a
 * multiple of — the rewrite pass moving on to what to search for, and the
 * searching pass walking through its retrieval queries.
 *
 * `runKey` identifies the particular run of the stage — it changes whenever a
 * new progress event arrives — so the clock restarts on every step rather
 * than carrying over from the last one. Timed from the client's receipt of
 * the event, not the server's `emittedAt`, so clock skew cannot skip a phase.
 */
export function useStageElapsed(runKey: string | null): number {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    setTicks(0);
    if (runKey === null) return undefined;
    const timer = window.setInterval(() => {
      setTicks((count) => {
        const next = count + 1;
        if (next * STAGE_TICK_MS >= STAGE_CLOCK_LIMIT_MS) window.clearInterval(timer);
        return next;
      });
    }, STAGE_TICK_MS);
    return () => window.clearInterval(timer);
  }, [runKey]);

  return ticks * STAGE_TICK_MS;
}
