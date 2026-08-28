'use client';

// useFlow — tracks a multi-step user journey ("flow") as a group of GA4 events
// that share a flow_id, so the whole sequence can be reconstructed in GA4
// (funnel/path exploration). Mount the hook in the component that scopes the
// flow (e.g. an edit dialog): a fresh flow_id is minted per mount, and closed
// with end() (which also stamps duration_ms).
//
//   const flow = useFlow('shortcut_tray');
//   flow.track('shortcut_added', { item_type: 'bani', item_id: 4 });
//   flow.end('shortcut_edit_completed', { added_count: 3, removed_count: 1 });
//
// Opt-in drop-off: pass { abandonEvent } to fire that event on unmount if the
// flow was never end()ed.
import { useRef, useCallback, useEffect } from 'react';
import { trackEvent } from './events';

interface UseFlowOptions {
  abandonEvent?: string;
}

const newId = (feature: string): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${feature}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function useFlow(feature: string, options: UseFlowOptions = {}) {
  const idRef = useRef<string>('');
  const startRef = useRef<number>(0);
  const endedRef = useRef(false);
  if (!idRef.current) {
    idRef.current = newId(feature);
    startRef.current = Date.now();
  }

  const track = useCallback(
    (name: string, params: Record<string, unknown> = {}) => {
      trackEvent(name, { feature, flow_id: idRef.current, ...params });
    },
    [feature],
  );

  const end = useCallback(
    (name: string, params: Record<string, unknown> = {}) => {
      endedRef.current = true;
      track(name, { duration_ms: Date.now() - startRef.current, ...params });
    },
    [track],
  );

  const { abandonEvent } = options;
  useEffect(
    () => () => {
      if (abandonEvent && !endedRef.current) {
        trackEvent(abandonEvent, {
          feature,
          flow_id: idRef.current,
          duration_ms: Date.now() - startRef.current,
        });
      }
    },
    [abandonEvent, feature],
  );

  return { flowId: idRef.current, track, end };
}
