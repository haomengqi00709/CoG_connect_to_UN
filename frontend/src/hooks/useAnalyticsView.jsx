// @author Nishitha Thatha Anil
import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * useAnalyticsView
 * Shared data-fetching hook for all analytics view components.
 * Eliminates the identical useState×4 + useEffect + try/catch/finally
 * boilerplate that previously appeared in every view file.
 *
 * @param {Function} fetcher  Async function that returns { data, nerdStats }
 * @returns {{ loading, error, data, nerdStats, refetch }}
 */
export function useAnalyticsView(fetcher) {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  // Tracks whether the component is still mounted to prevent setState calls
  // after unmount (avoids state-update-on-unmounted-component warnings).
  const mountedRef = useRef(true);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [nerdStats, setNerdStats] = useState({});

  const run = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetcherRef.current();
      if (mountedRef.current) {
        setData(result.data);
        setNerdStats(result.nerdStats ?? {});
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message || 'Failed to load data');
        setNerdStats({});
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []); // stable ref pattern — no caller useCallback needed

  useEffect(() => {
    mountedRef.current = true;
    run();
    return () => {
      mountedRef.current = false;
    };
  }, [run]);

  return { loading, error, data, nerdStats, refetch: run };
}
