"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, apiRequest, apiRequestPaginated, publicApiRequest, type Pagination } from "./api";

export const PAGE_SIZES = [10, 20, 50] as const;

/** URL-backed list state: filters live in the query string, so pages are shareable and refresh-safe. */
export function useListQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const params = useMemo(() => {
    const result: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }, [searchParams]);

  const update = useCallback(
    (changes: Record<string, string>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      // Any filter change goes back to page 1.
      if (!("page" in changes)) next.delete("page");
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const clear = useCallback(() => router.replace(pathname, { scroll: false }), [router, pathname]);

  return { params, queryString: searchParams.toString(), update, clear };
}

/** Debounced search box value that writes `search` to the URL. */
export function useSearchInput(current: string, update: (changes: Record<string, string>) => void) {
  const [value, setValue] = useState(current);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (value !== current) update({ search: value });
    }, 400);
    return () => clearTimeout(timer);
  }, [value, current, update]);

  return [value, setValue] as const;
}

export interface ApiListState<T> {
  rows: T[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const errorText = (error: unknown): string =>
  error instanceof ApiError ? error.message : "Something went wrong. Please try again.";

export function useApiList<T>(path: string, queryString: string): ApiListState<T> {
  const [tick, setTick] = useState(0);
  const key = `${path}?${queryString}#${tick}`;
  const [state, setState] = useState<{ key: string; rows: T[]; pagination: Pagination | null; error: string | null }>({
    key: "",
    rows: [],
    pagination: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    apiRequestPaginated<T>(`${path}${queryString ? `?${queryString}` : ""}`)
      .then((result) => !cancelled && setState({ key, rows: result.data, pagination: result.pagination, error: null }))
      .catch((error: unknown) => !cancelled && setState({ key, rows: [], pagination: null, error: errorText(error) }));
    return () => {
      cancelled = true;
    };
  }, [path, queryString, key]);

  const current = state.key === key;
  return {
    rows: current ? state.rows : [],
    pagination: current ? state.pagination : null,
    loading: !current,
    error: current ? state.error : null,
    reload: () => setTick((value) => value + 1),
  };
}

export function useApiResource<T>(path: string, options?: { public?: boolean }) {
  const [tick, setTick] = useState(0);
  const key = `${path}#${tick}`;
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>({ key: "" });
  const isPublic = options?.public ?? false;

  useEffect(() => {
    let cancelled = false;
    (isPublic ? publicApiRequest<T>(path) : apiRequest<T>(path))
      .then((data) => !cancelled && setState({ key, data }))
      .catch((error: unknown) => !cancelled && setState({ key, error: errorText(error) }));
    return () => {
      cancelled = true;
    };
  }, [path, key, isPublic]);

  const current = state.key === key;
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : undefined,
    loading: !current,
    reload: () => setTick((value) => value + 1),
  };
}
