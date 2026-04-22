import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TEXTS } from '@/constants';

interface FetchState {
  loading: boolean;
  res: Response | null;
  data: any;
  error: any;
}

interface FetchProps {
  url: string;
  children: (state: FetchState) => React.ReactNode;
  options?: RequestInit;
  timeout?: number;
  transform?: (res: Response) => Promise<any>;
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

  const fetchData = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(reject, timeout, TEXTS.TIMEOUT_ERROR)
    );

    Promise.race([timeoutPromise, fetch(url, options)])
      .then((res) =>
        transform(res as Response)
          .then((data) => {
            if (mountedRef.current) setState({ loading: false, res: res as Response, data, error: null });
          })
          .catch((error) => {
            if (mountedRef.current) setState({ loading: false, res: res as Response, data: null, error });
          })
      )
      .catch((error) => {
        if (mountedRef.current) setState({ loading: false, res: null, data: null, error });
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
