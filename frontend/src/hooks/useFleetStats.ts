import { useEffect, useState } from 'react';
import { fetchCars } from '../api/cars';
import { fetchFilterMeta } from '../api/meta';

/**
 * Summary fleet counts displayed in the header logbook gauge.
 */
export interface FleetStats {
  /** Total number of registered dealers. */
  i_dealers_count: number;
  /** Total number of cars in stock. */
  i_cars_count: number;
  /** Fill percentage (0-100) for the header progress bar. */
  i_fill_percent: number;
}

/**
 * Fetches aggregate dealer and car counts once on mount for the header gauge.
 *
 * @returns FleetStats object.
 */
export function useFleetStats(): FleetStats {
  const [o_stats, setStats] = useState<FleetStats>({
    i_dealers_count: 0,
    i_cars_count: 0,
    i_fill_percent: 0,
  });

  useEffect(() => {
    const o_controller = new AbortController();

    Promise.all([
      fetchFilterMeta(o_controller.signal),
      fetchCars({ per_page: 1 }, o_controller.signal),
    ])
      .then(([o_meta, o_cars_page]) => {
        const i_dealers_count = o_meta.dealers.length;
        const i_cars_count = o_cars_page.meta.total;
        const i_capacity = Math.max(1, i_dealers_count * 10);
        const i_fill_percent = Math.min(100, Math.round((i_cars_count / i_capacity) * 100));

        setStats({
          i_dealers_count,
          i_cars_count,
          i_fill_percent,
        });
      })
      .catch(() => {
        // Silently ignore abort or transient header stats errors.
      });

    return () => o_controller.abort();
  }, []);

  return o_stats;
}

