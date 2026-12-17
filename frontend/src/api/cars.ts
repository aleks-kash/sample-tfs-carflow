import type { Car, CarFuel, CarSize, PaginatedResponse, SingleResponse } from '../types';
import { apiRequest, buildQueryString } from './client';

/**
 * Query filter parameters for listing cars.
 */
export interface CarFilterParams {
  /** Selected manufacturer IDs. */
  manufacturer_ids?: number[];
  /** Selected dealer IDs. */
  dealer_ids?: number[];
  /** Selected car sizes. */
  sizes?: CarSize[];
  /** Selected car colors. */
  colors?: string[];
  /** Selected car fuel types. */
  fuels?: CarFuel[];
  /** Minimum production year. */
  year_from?: string;
  /** Maximum production year. */
  year_to?: string;
  /** Minimum price. */
  price_from?: string;
  /** Maximum price. */
  price_to?: string;
  /** Search query matching car model. */
  search?: string;
  /** Sort field (prefix '-' for descending). */
  sort?: string;
  /** Page number. */
  page?: number;
  /** Items per page. */
  per_page?: number;
}

/**
 * Payload for creating or updating a car.
 */
export interface CarPayload {
  /** Manufacturer identifier. */
  manufacturer_id: number;
  /** Optional dealer identifier. */
  dealer_id: number | null;
  /** Model name. */
  model: string;
  /** Car size category. */
  size: CarSize;
  /** Car color name. */
  color: string;
  /** Car fuel type. */
  fuel: CarFuel;
  /** Production year. */
  year: number;
  /** Price string. */
  price: string;
}

/**
 * Fetches a filtered and paginated list of cars.
 *
 * @param o_params Filter and pagination parameters.
 * @param o_signal Optional AbortSignal.
 * @returns Paginated car response.
 */
export function fetchCars(
  o_params: CarFilterParams,
  o_signal?: AbortSignal,
): Promise<PaginatedResponse<Car>> {
  const s_query = buildQueryString({
    manufacturer_ids: o_params.manufacturer_ids,
    dealer_ids: o_params.dealer_ids,
    sizes: o_params.sizes,
    colors: o_params.colors,
    fuels: o_params.fuels,
    year_from: o_params.year_from,
    year_to: o_params.year_to,
    price_from: o_params.price_from,
    price_to: o_params.price_to,
    search: o_params.search,
    sort: o_params.sort,
    page: o_params.page,
    per_page: o_params.per_page,
  });

  return apiRequest<PaginatedResponse<Car>>(`/cars${s_query}`, {
    signal: o_signal,
  });
}

/**
 * Creates a new car.
 *
 * @param o_payload Car creation data.
 * @returns Created car resource.
 */
export function createCar(o_payload: CarPayload): Promise<SingleResponse<Car>> {
  return apiRequest<SingleResponse<Car>>('/cars', {
    method: 'POST',
    body: JSON.stringify(o_payload),
  });
}

/**
 * Updates an existing car.
 *
 * @param i_id Car identifier.
 * @param o_payload Updated car fields.
 * @returns Updated car resource.
 */
export function updateCar(
  i_id: number,
  o_payload: Partial<CarPayload>,
): Promise<SingleResponse<Car>> {
  return apiRequest<SingleResponse<Car>>(`/cars/${i_id}`, {
    method: 'PUT',
    body: JSON.stringify(o_payload),
  });
}

/**
 * Deletes a car by identifier.
 *
 * @param i_id Car identifier.
 */
export function deleteCar(i_id: number): Promise<void> {
  return apiRequest<void>(`/cars/${i_id}`, {
    method: 'DELETE',
  });
}

