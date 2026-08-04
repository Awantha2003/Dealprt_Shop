import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../lib/apiClient';

interface AsyncState<T> {
  data: T | null;
  error: string | null;
  statusCode: number | null;
  isLoading: boolean;
  reload: () => void;
}

/**
 * Small data-fetching primitive: runs `fn` whenever `deps` change, exposes
 * loading/error state and a manual `reload` for retry buttons.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [nonce, setNonce] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const reload = useCallback(() => setNonce((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    setStatusCode(null);

    fnRef.
    current().
    then((result) => {
      if (!active) return;
      setData(result);
    }).
    catch((caught: unknown) => {
      if (!active) return;
      setData(null);
      if (caught instanceof ApiError) {
        setError(caught.message);
        setStatusCode(caught.statusCode);
      } else {
        setError('Unable to reach the API. Please check your connection and try again.');
      }
    }).
    finally(() => {
      if (active) setIsLoading(false);
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  return { data, error, statusCode, isLoading, reload };
}