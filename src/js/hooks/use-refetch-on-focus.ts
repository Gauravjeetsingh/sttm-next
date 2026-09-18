import { useEffect, useRef, useState } from 'react';

// How long to wait between focus-triggered refetches, so rapid tab switching
// doesn't spam the folders endpoint.
const MIN_INTERVAL_MS = 10_000;

/**
 * Returns a counter that increments when the tab regains focus/visibility
 * (throttled). The folder-sync hooks add it to their fetch-effect deps so a
 * change made on another device — e.g. a pothi deleted in the Sundar Gutka app
 * — is pulled the next time the user returns to the STTM tab, instead of only
 * on a full logout / re-login.
 */
export function useRefetchOnFocus(): number {
  const [nonce, setNonce] = useState(0);
  // Seed with mount time so the initial login sync isn't immediately followed
  // by a redundant focus refetch.
  const lastRef = useRef(Date.now());

  useEffect(() => {
    const trigger = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }
      const now = Date.now();
      if (now - lastRef.current < MIN_INTERVAL_MS) return;
      lastRef.current = now;
      setNonce((n) => n + 1);
    };

    window.addEventListener('focus', trigger);
    document.addEventListener('visibilitychange', trigger);
    return () => {
      window.removeEventListener('focus', trigger);
      document.removeEventListener('visibilitychange', trigger);
    };
  }, []);

  return nonce;
}
