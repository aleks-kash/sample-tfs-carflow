import { useEffect, useState } from 'react';

/**
 * Returns a debounced copy of a value that updates after the specified delay.
 *
 * @param x_value Input value to debounce.
 * @param i_delay_ms Delay in milliseconds.
 * @returns Debounced value.
 */
export function useDebounce<T>(x_value: T, i_delay_ms: number): T {
  const [x_debounced, setDebounced] = useState<T>(x_value);

  useEffect(() => {
    const i_timer = window.setTimeout(() => {
      setDebounced(x_value);
    }, i_delay_ms);

    return () => {
      window.clearTimeout(i_timer);
    };
  }, [x_value, i_delay_ms]);

  return x_debounced;
}

