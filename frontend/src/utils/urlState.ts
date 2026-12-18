import type { ActiveFilters } from '../components/FilterPanel';
import type { BodySize, FuelType, NavTab, PaintKey } from '../types/fleet';

/**
 * URL-synchronized application navigation and filter state.
 */
export interface UrlAppState {
  s_tab: NavTab;
  o_filters: ActiveFilters;
  text_search: string;
  i_page: number;
  i_per_page?: number;
}

const A_TAB_TO_PATH: Record<NavTab, string> = {
  ALL_CARS: '/cars',
  MANUFACTURERS: '/manufacturers',
  DEALERS: '/dealers',
  SETTINGS: '/settings',
};

const A_VALID_SIZES: BodySize[] = ['COMPACT', 'SEDAN', 'SUV', 'TRUCK', 'VAN'];
const A_VALID_FUELS: FuelType[] = ['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID'];
const A_VALID_PAINTS: PaintKey[] = [
  'Irish Green',
  'Guards Red',
  'Gulf Blue',
  'Grand Prix White',
  'Slate Gray',
  'Onyx Black',
];

/**
 * Parses the current browser URL path and query string into structured app state.
 *
 * @returns Parsed tab, filters, search, page, and optional per-page size.
 */
export function parseUrlState(): UrlAppState {
  const s_path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/cars';
  let s_tab: NavTab = 'ALL_CARS';
  if (s_path === '/manufacturers') s_tab = 'MANUFACTURERS';
  else if (s_path === '/dealers') s_tab = 'DEALERS';
  else if (s_path === '/settings') s_tab = 'SETTINGS';

  const o_params = new URLSearchParams(window.location.search);

  const a_manufacturers = (o_params.get('manufacturers') ?? '')
    .split(',')
    .map((s_v) => s_v.trim().toUpperCase())
    .filter(Boolean);

  const s_dealer = o_params.get('dealer')?.trim() || 'ALL';

  const a_sizes = (o_params.get('sizes') ?? '')
    .split(',')
    .map((s_v) => s_v.trim().toUpperCase() as BodySize)
    .filter((s_v) => A_VALID_SIZES.includes(s_v));

  const a_paints = (o_params.get('paints') ?? '')
    .split(',')
    .map((s_v) => s_v.trim() as PaintKey)
    .filter((s_v) => A_VALID_PAINTS.includes(s_v));

  const a_fuels = (o_params.get('fuels') ?? '')
    .split(',')
    .map((s_v) => s_v.trim().toUpperCase() as FuelType)
    .filter((s_v) => A_VALID_FUELS.includes(s_v));

  const text_search = o_params.get('search') ?? '';
  const i_page = Math.max(1, Number.parseInt(o_params.get('page') ?? '1', 10) || 1);
  const i_raw_per_page = Number.parseInt(o_params.get('per_page') ?? '', 10);
  const i_per_page = [6, 12, 24].includes(i_raw_per_page) ? i_raw_per_page : undefined;

  return {
    s_tab,
    o_filters: {
      manufacturers: a_manufacturers,
      dealerId: s_dealer,
      bodySizes: a_sizes,
      paints: a_paints,
      fuels: a_fuels,
    },
    text_search,
    i_page,
    i_per_page,
  };
}

/**
 * Builds a shareable URL string from the current tab and applied filter state
 * and updates the browser address bar via History API.
 *
 * @param o_state Current app navigation and applied filter state.
 * @param is_replace Whether to use `replaceState` instead of `pushState`.
 */
export function writeUrlState(o_state: UrlAppState, is_replace = false): void {
  const s_path = A_TAB_TO_PATH[o_state.s_tab] ?? '/cars';
  const o_params = new URLSearchParams();

  if (o_state.s_tab === 'ALL_CARS') {
    if (o_state.o_filters.manufacturers.length > 0) {
      o_params.set('manufacturers', o_state.o_filters.manufacturers.join(','));
    }
    if (o_state.o_filters.dealerId && o_state.o_filters.dealerId !== 'ALL') {
      o_params.set('dealer', o_state.o_filters.dealerId);
    }
    if (o_state.o_filters.bodySizes.length > 0) {
      o_params.set('sizes', o_state.o_filters.bodySizes.join(','));
    }
    if (o_state.o_filters.paints.length > 0) {
      o_params.set('paints', o_state.o_filters.paints.join(','));
    }
    if (o_state.o_filters.fuels.length > 0) {
      o_params.set('fuels', o_state.o_filters.fuels.join(','));
    }
    if (o_state.text_search.trim() !== '') {
      o_params.set('search', o_state.text_search.trim());
    }
    if (o_state.i_page > 1) {
      o_params.set('page', String(o_state.i_page));
    }
    if (o_state.i_per_page && o_state.i_per_page !== 6) {
      o_params.set('per_page', String(o_state.i_per_page));
    }
  }

  const s_query = o_params.toString();
  const s_next_url = s_query ? `${s_path}?${s_query}` : s_path;
  const s_current_url = `${window.location.pathname}${window.location.search}`;

  if (s_next_url === s_current_url) {
    return;
  }

  if (is_replace) {
    window.history.replaceState(null, '', s_next_url);
  } else {
    window.history.pushState(null, '', s_next_url);
  }
}

