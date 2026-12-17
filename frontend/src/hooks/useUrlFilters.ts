import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from './useDebounce';

/**
 * Provides URL-synchronized filter state helpers for list pages.
 *
 * @returns Object with URL search param getters, mutators, and raw query key.
 */
export function useUrlFilters() {
  const [o_search_params, setSearchParams] = useSearchParams();

  const getArray = useCallback(
    (s_key: string): string[] => o_search_params.getAll(s_key),
    [o_search_params],
  );

  const getScalar = useCallback(
    (s_key: string, s_fallback = ''): string => o_search_params.get(s_key) ?? s_fallback,
    [o_search_params],
  );

  const setArray = useCallback(
    (s_key: string, a_values: string[]): void => {
      const o_next = new URLSearchParams(o_search_params);
      o_next.delete(s_key);
      for (const s_val of a_values) {
        if (s_val) {
          o_next.append(s_key, s_val);
        }
      }
      o_next.set('page', '1');
      setSearchParams(o_next, { replace: true });
    },
    [o_search_params, setSearchParams],
  );

  const setScalar = useCallback(
    (s_key: string, s_value: string): void => {
      const o_next = new URLSearchParams(o_search_params);
      if (s_value) {
        o_next.set(s_key, s_value);
      } else {
        o_next.delete(s_key);
      }
      if (s_key !== 'page') {
        o_next.set('page', '1');
      }
      setSearchParams(o_next, { replace: true });
    },
    [o_search_params, setSearchParams],
  );

  const removeValue = useCallback(
    (s_key: string, s_value?: string): void => {
      const o_next = new URLSearchParams(o_search_params);
      if (s_value === undefined) {
        o_next.delete(s_key);
      } else {
        const a_remaining = o_next.getAll(s_key).filter((s_item) => s_item !== s_value);
        o_next.delete(s_key);
        for (const s_item of a_remaining) {
          o_next.append(s_key, s_item);
        }
      }
      o_next.set('page', '1');
      setSearchParams(o_next, { replace: true });
    },
    [o_search_params, setSearchParams],
  );

  const reset = useCallback((): void => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  return {
    o_search_params,
    s_params_key: o_search_params.toString(),
    getArray,
    getScalar,
    setArray,
    setScalar,
    removeValue,
    reset,
  };
}

/**
 * Manages a local input value that synchronizes to a URL search param after a debounce delay.
 *
 * @param s_key URL search parameter name.
 * @param i_delay_ms Debounce delay in milliseconds.
 * @returns Tuple of current input string and setter function.
 */
export function useDebouncedParam(s_key: string, i_delay_ms = 300): [string, (s_val: string) => void] {
  const [o_search_params, setSearchParams] = useSearchParams();
  const s_url_value = o_search_params.get(s_key) ?? '';
  const [s_local, setLocal] = useState<string>(s_url_value);
  const s_debounced = useDebounce(s_local, i_delay_ms);

  useEffect(() => {
    setLocal(s_url_value);
  }, [s_url_value]);

  useEffect(() => {
    if (s_debounced === s_url_value) {
      return;
    }
    const o_next = new URLSearchParams(o_search_params);
    if (s_debounced) {
      o_next.set(s_key, s_debounced);
    } else {
      o_next.delete(s_key);
    }
    o_next.set('page', '1');
    setSearchParams(o_next, { replace: true });
  }, [s_debounced, s_url_value, s_key, o_search_params, setSearchParams]);

  return [s_local, setLocal];
}

