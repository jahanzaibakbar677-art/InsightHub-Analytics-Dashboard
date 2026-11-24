"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, toApiError, type ApiQuery } from "@/services/api-client";

export interface ApiQueryState<T> {
  data: T | null;
  error: ApiError | null;
  /** True while any request is in flight (including refetches). */
  isFetching: boolean;
  /** True only while there is no data yet. */
  isLoading: boolean;
  refetch: () => void;
}

/**
 * Fetch data for an `ApiQuery`, refetching whenever its key changes.
 * Previous data is kept during refetches to avoid layout jumps (stale-while-revalidate),
 * and in-flight requests are aborted when the key changes or the component unmounts.
 */
export function useApiQuery<T>(query: ApiQuery<T>): ApiQueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);

  const queryRef = useRef(query);
  useEffect(() => {
    queryRef.current = query;
  });

  const { key } = query;

  useEffect(() => {
    const controller = new AbortController();
    setIsFetching(true);
    setError(null);

    queryRef.current
      .fetcher(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setData(result);
        setIsFetching(false);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(toApiError(caught));
        setIsFetching(false);
      });

    return () => controller.abort();
  }, [key, reloadToken]);

  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  return { data, error, isFetching, isLoading: isFetching && data === null, refetch };
}
