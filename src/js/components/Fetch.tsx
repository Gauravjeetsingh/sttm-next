import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TEXTS } from '@/constants';

export interface FetchState {
  loading: boolean;
  res: Response | null;
  // Response body from `transform(res)` (defaults to `res.json()`). Left as `any`
  // because render-prop consumers read arbitrary fields off it without narrowing;
  // tightening to `unknown` cascades type errors across every Fetch call site.
  data: any;
  error: unknown;
}

interface FetchProps {
  url: string;
  children: (state: FetchState) => React.ReactNode;
  options?: RequestInit;
  timeout?: number;
  transform?: (res: Response) => Promise<unknown>;
}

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
  // Bumped on every request so a superseded (older `url`) response that resolves
  // late can't overwrite the newest one — e.g. switching language and the
  // previous fetch landing after the current one.
  const requestIdRef = useRef(0);

  const fetchData = useCallback(() => {
    const requestId = ++requestIdRef.current;
    const isCurrent = () => mountedRef.current && requestId === requestIdRef.current;
    setState((s) => ({ ...s, loading: true }));

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(reject, timeout, TEXTS.TIMEOUT_ERROR)
    );

    Promise.race([timeoutPromise, fetch(url, options)])
      .then((res) =>
        transform(res as Response)
          .then((data) => {
            if (isCurrent()) setState({ loading: false, res: res as Response, data, error: null });
          })
          .catch((error) => {
            if (isCurrent()) setState({ loading: false, res: res as Response, data: null, error });
          })
      )
      .catch((error) => {
        if (isCurrent()) setState({ loading: false, res: null, data: null, error });
      });
  }, [url, timeout]);

  useEffect(() => {
    mountedRef.current = true;
    fetchData();
    return () => { mountedRef.current = false; };
  }, [fetchData]);

  return <>{children(state)}</>;
};

export default Fetch;
