import type { FilterMeta } from '../types';
import { apiRequest } from './client';

/**
 * Fetches filter options and reference lists from the backend API.
 *
 * @param o_signal Optional AbortSignal for request cancellation.
 * @returns Filter metadata object.
 */
export function fetchFilterMeta(o_signal?: AbortSignal): Promise<FilterMeta> {
  return apiRequest<FilterMeta>('/meta/filters', { signal: o_signal });
}

