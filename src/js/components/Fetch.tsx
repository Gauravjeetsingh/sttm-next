import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TEXTS } from '@/constants';
import { DEV_HUKAMNAMA_STUB, isHukamnamaUrl } from '@/pages/Hukamnama/dev-stub';

interface FetchState {
  loading: boolean;
  res: Response | null;
  data: unknown;
  error: unknown;
}

interface FetchProps {
  url: string;
  children: (state: FetchState) => React.ReactNode;
  options?: RequestInit;
  timeout?: number;
  transform?: (res: Response) => Promise<unknown>;
}

const CACHE_PREFIX = 'sttm.fetch-cache.';

// Read/write a small localStorage cache so 429 / network blips can fall
// back to the last good payload instead of crashing the page. Keyed by
// the request URL. Best-effort only — silent on JSON or quota errors.
const readCache = (key: string): unknown => {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
};

const writeCache = (key: string, data: unknown): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(data));
  } catch {
    /* quota / serialization failures intentionally swallowed */
  }
};

const Fetch: React.FC<FetchProps> = ({
  url,
  children,
  options = {},
  timeout = 10000,
  transform = (r: Response) => r.json(),
}) => {
  const [state, setState] = useState<FetchState>({
    loading: true,
    res: null,
    data: null,
    error: null,
  });
  const mountedRef = useRef(true);

  const fetchData = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(reject, timeout, TEXTS.TIMEOUT_ERROR)
    );

    const handleFailure = (error: unknown) => {
      if (!mountedRef.current) return;
      const cached = readCache(url);
      if (cached !== undefined) {
        // Serve the last good payload so the UI keeps rendering on
        // transient 429 / network failures.
        setState({ loading: false, res: null, data: cached, error: null });
        return;
      }
      // Last-resort dev fallback: BaniDB rate-limits aggressively in
      // local dev. Returning a minimal hukamnama stub for those URLs
      // keeps the page rendering so UI iteration isn't blocked.
      if (process.env.NODE_ENV !== 'production' && isHukamnamaUrl(url)) {
        setState({
          loading: false,
          res: null,
          data: DEV_HUKAMNAMA_STUB,
          error: null,
        });
        return;
      }
      setState({ loading: false, res: null, data: null, error });
    };

    Promise.race([timeoutPromise, fetch(url, options)])
      .then((res) => {
        const response = res as Response;
        // Treat non-2xx as a failure too — otherwise transform() (default
        // r.json()) explodes on a "Too Many Requests" text body.
        if (!response.ok) {
          handleFailure(new Error(`HTTP ${response.status}`));
          return;
        }
        transform(response)
          .then((data) => {
            if (!mountedRef.current) return;
            writeCache(url, data);
            setState({ loading: false, res: response, data, error: null });
          })
          .catch(handleFailure);
      })
      .catch(handleFailure);
  }, [url, timeout]);

  useEffect(() => {
    mountedRef.current = true;
    fetchData();
    return () => { mountedRef.current = false; };
  }, [fetchData]);

  return <>{children(state)}</>;
};

export default Fetch;
