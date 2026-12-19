import { useEffect, useState } from 'react';
import { fetchBackendCarsPage, fetchBackendFleetData } from '../api/fleetApi';
import type { ActiveFilters } from '../components/FilterPanel';
import type { ChassisCar, DealerLocation, ManufacturerInfo, ManufacturerKey } from '../types/fleet';

/**
 * Input parameters for the `useFleetData` hook.
 */
interface UseFleetDataParams {
  o_applied_filters: ActiveFilters;
  text_applied_search: string;
  i_current_page: number;
  i_items_per_page: number;
}

/**
 * Manages initial fleet metadata loading and server-side filtered/paginated car queries.
 *
 * @param o_params Applied filters, search, and pagination inputs.
 * @returns Reactive fleet collections, loading/error states, and state setters.
 */
export function useFleetData(o_params: UseFleetDataParams) {
  const { o_applied_filters, text_applied_search, i_current_page, i_items_per_page } = o_params;

  const [a_cars, setCars] = useState<ChassisCar[]>([]);
  const [a_page_cars, setPageCars] = useState<ChassisCar[]>([]);
  const [i_total_pages, setTotalPages] = useState<number>(1);
  const [i_total_filtered, setTotalFiltered] = useState<number>(0);
  const [is_loading, setLoading] = useState<boolean>(true);
  const [is_cars_loading, setCarsLoading] = useState<boolean>(false);
  const [is_meta_ready, setMetaReady] = useState<boolean>(false);
  const [i_refresh_tick, setRefreshTick] = useState<number>(0);
  const [text_api_error, setApiError] = useState<string | null>(null);

  const [a_dealers, setDealers] = useState<DealerLocation[]>([]);
  const [a_manufacturers, setManufacturers] = useState<ManufacturerKey[]>([]);
  const [a_manufacturers_info, setManufacturersInfo] = useState<ManufacturerInfo[]>([]);
  const [o_mfr_id_map, setMfrIdMap] = useState<Record<string, number>>({});
  const [o_dealer_id_map, setDealerIdMap] = useState<Record<string, number>>({});

  useEffect(() => {
    let is_active = true;
    fetchBackendFleetData()
      .then((o_data) => {
        if (!is_active) return;
        setCars(o_data.a_cars);
        setDealers(o_data.a_dealers);
        setManufacturers(o_data.a_manufacturers.map((o_m) => o_m.key));
        setManufacturersInfo(o_data.a_manufacturers);
        setMfrIdMap(o_data.o_manufacturer_id_by_key);
        setDealerIdMap(o_data.o_dealer_id_by_key);
        setCarsLoading(true);
        setMetaReady(true);
      })
      .catch((e_err: unknown) => {
        if (!is_active) return;
        setApiError(e_err instanceof Error ? e_err.message : 'Failed to load backend data.');
      })
      .finally(() => {
        if (is_active) setLoading(false);
      });
    return () => {
      is_active = false;
    };
  }, []);

  useEffect(() => {
    if (!is_meta_ready) return;
    const o_controller = new AbortController();
    fetchBackendCarsPage(
      {
        a_manufacturers: o_applied_filters.manufacturers,
        s_dealer_id: o_applied_filters.dealerId,
        a_body_sizes: o_applied_filters.bodySizes,
        a_paints: o_applied_filters.paints,
        a_fuels: o_applied_filters.fuels,
        text_search: text_applied_search,
        i_page: i_current_page,
        i_per_page: i_items_per_page,
        o_manufacturer_id_by_key: o_mfr_id_map,
        o_dealer_id_by_key: o_dealer_id_map,
      },
      o_controller.signal,
    )
      .then((o_page) => {
        setPageCars(o_page.a_cars);
        setTotalPages(Math.max(1, o_page.i_last_page));
        setTotalFiltered(o_page.i_total);
        setApiError(null);
      })
      .catch((e_err: unknown) => {
        if (e_err instanceof DOMException && e_err.name === 'AbortError') return;
        setApiError(e_err instanceof Error ? e_err.message : 'Failed to load filtered cars.');
      })
      .finally(() => {
        if (!o_controller.signal.aborted) setCarsLoading(false);
      });
    return () => {
      o_controller.abort();
    };
  }, [
    is_meta_ready,
    o_applied_filters,
    text_applied_search,
    i_current_page,
    i_items_per_page,
    o_mfr_id_map,
    o_dealer_id_map,
    i_refresh_tick,
  ]);

  const triggerRefresh = () => {
    setCarsLoading(true);
    setRefreshTick((i_prev) => i_prev + 1);
  };

  return {
    a_cars,
    setCars,
    a_page_cars,
    i_total_pages,
    i_total_filtered,
    is_loading,
    is_cars_loading,
    setCarsLoading,
    text_api_error,
    a_dealers,
    setDealers,
    a_manufacturers,
    setManufacturers,
    a_manufacturers_info,
    setManufacturersInfo,
    o_mfr_id_map,
    setMfrIdMap,
    o_dealer_id_map,
    setDealerIdMap,
    triggerRefresh,
  };
}

