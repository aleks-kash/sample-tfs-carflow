import type { Dealer, PaginatedResponse, SingleResponse } from '../types';
import { apiRequest, buildQueryString } from './client';

/**
 * Query filter parameters for listing dealers.
 */
export interface DealerFilterParams {
  /** Selected countries. */
  countries?: string[];
  /** Selected cities. */
  cities?: string[];
  /** Selected manufacturer IDs. */
  manufacturer_ids?: number[];
  /** Minimum employees count. */
  employees_min?: string;
  /** Maximum employees count. */
  employees_max?: string;
  /** Minimum cars count. */
  cars_min?: string;
  /** Maximum cars count. */
  cars_max?: string;
  /** Search query matching dealer name. */
  search?: string;
  /** Sort field (prefix '-' for descending). */
  sort?: string;
  /** Page number. */
  page?: number;
  /** Items per page. */
  per_page?: number;
}

/**
 * Payload for creating or updating a dealer.
 */
export interface DealerPayload {
  /** Dealership name. */
  name: string;
  /** Dealership city. */
  city: string;
  /** Dealership country. */
  country: string;
  /** Number of employees. */
  employees_count: number;
  /** Associated manufacturer IDs. */
  manufacturer_ids?: number[];
}

/**
 * Fetches a filtered and paginated list of dealers.
 *
 * @param o_params Filter and pagination parameters.
 * @param o_signal Optional AbortSignal.
 * @returns Paginated dealer response.
 */
export function fetchDealers(
  o_params: DealerFilterParams,
  o_signal?: AbortSignal,
): Promise<PaginatedResponse<Dealer>> {
  const s_query = buildQueryString({
    countries: o_params.countries,
    cities: o_params.cities,
    manufacturer_ids: o_params.manufacturer_ids,
    employees_min: o_params.employees_min,
    employees_max: o_params.employees_max,
    cars_min: o_params.cars_min,
    cars_max: o_params.cars_max,
    search: o_params.search,
    sort: o_params.sort,
    page: o_params.page,
    per_page: o_params.per_page,
  });

  return apiRequest<PaginatedResponse<Dealer>>(`/dealers${s_query}`, {
    signal: o_signal,
  });
}

/**
 * Creates a new dealer.
 *
 * @param o_payload Dealer creation data.
 * @returns Created dealer resource.
 */
export function createDealer(o_payload: DealerPayload): Promise<SingleResponse<Dealer>> {
  return apiRequest<SingleResponse<Dealer>>('/dealers', {
    method: 'POST',
    body: JSON.stringify(o_payload),
  });
}

/**
 * Updates an existing dealer.
 *
 * @param i_id Dealer identifier.
 * @param o_payload Updated dealer fields.
 * @returns Updated dealer resource.
 */
export function updateDealer(
  i_id: number,
  o_payload: Partial<DealerPayload>,
): Promise<SingleResponse<Dealer>> {
  return apiRequest<SingleResponse<Dealer>>(`/dealers/${i_id}`, {
    method: 'PUT',
    body: JSON.stringify(o_payload),
  });
}

/**
 * Deletes a dealer by identifier.
 *
 * @param i_id Dealer identifier.
 */
export function deleteDealer(i_id: number): Promise<void> {
  return apiRequest<void>(`/dealers/${i_id}`, {
    method: 'DELETE',
  });
}

