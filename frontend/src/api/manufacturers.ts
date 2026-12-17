import type { Manufacturer, PaginatedResponse, SingleResponse } from '../types';
import { apiRequest, buildQueryString } from './client';

/**
 * Payload for creating or updating a manufacturer.
 */
export interface ManufacturerPayload {
  /** Unique manufacturer name. */
  name: string;
  /** Country of origin. */
  country: string;
  /** Optional list of associated dealer IDs. */
  dealer_ids?: number[];
}

/**
 * Fetches a paginated list of manufacturers.
 *
 * @param i_page Current page number.
 * @param i_per_page Page size.
 * @param o_signal Optional AbortSignal.
 * @returns Paginated manufacturer response.
 */
export function fetchManufacturers(
  i_page = 1,
  i_per_page = 15,
  o_signal?: AbortSignal,
): Promise<PaginatedResponse<Manufacturer>> {
  const s_query = buildQueryString({ page: i_page, per_page: i_per_page });
  return apiRequest<PaginatedResponse<Manufacturer>>(`/manufacturers${s_query}`, {
    signal: o_signal,
  });
}

/**
 * Creates a new manufacturer.
 *
 * @param o_payload Manufacturer creation data.
 * @returns Created manufacturer resource.
 */
export function createManufacturer(
  o_payload: ManufacturerPayload,
): Promise<SingleResponse<Manufacturer>> {
  return apiRequest<SingleResponse<Manufacturer>>('/manufacturers', {
    method: 'POST',
    body: JSON.stringify(o_payload),
  });
}

/**
 * Updates an existing manufacturer.
 *
 * @param i_id Manufacturer identifier.
 * @param o_payload Updated manufacturer fields.
 * @returns Updated manufacturer resource.
 */
export function updateManufacturer(
  i_id: number,
  o_payload: Partial<ManufacturerPayload>,
): Promise<SingleResponse<Manufacturer>> {
  return apiRequest<SingleResponse<Manufacturer>>(`/manufacturers/${i_id}`, {
    method: 'PUT',
    body: JSON.stringify(o_payload),
  });
}

/**
 * Deletes a manufacturer by identifier.
 *
 * @param i_id Manufacturer identifier.
 */
export function deleteManufacturer(i_id: number): Promise<void> {
  return apiRequest<void>(`/manufacturers/${i_id}`, {
    method: 'DELETE',
  });
}

