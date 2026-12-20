import type { ReferenceCountry } from './countriesApi';
import { apiDelete, apiGetJson, apiSendJson } from './httpClient';

/**
 * City reference record from `/api/v1/cities`.
 */
export interface ReferenceCity {
  k_city: number;
  k_country: number;
  text_name: string;
  o_country?: ReferenceCountry;
  i_dealers_count?: number;
}

/**
 * Loads the list of cities (with nested countries) from Laravel API v1.
 *
 * @returns Array of city reference records.
 */
export async function fetchCities(): Promise<ReferenceCity[]> {
  const o_json = await apiGetJson<{ data: ReferenceCity[] }>(
    '/api/v1/cities?i_per_page=100',
    'Failed to load cities.',
  );
  return o_json.data;
}

/**
 * Creates a new city within a country.
 *
 * @param k_country Parent country primary key.
 * @param text_name City name.
 * @returns Created city record.
 */
export async function createCity(k_country: number, text_name: string): Promise<ReferenceCity> {
  const o_json = await apiSendJson<{ data: ReferenceCity }>(
    '/api/v1/cities',
    'POST',
    { k_country, text_name },
    'Failed to create city.',
  );
  return o_json.data;
}

/**
 * Updates an existing city.
 *
 * @param k_city City primary key.
 * @param k_country Parent country primary key.
 * @param text_name Updated city name.
 * @returns Updated city record.
 */
export async function updateCity(
  k_city: number,
  k_country: number,
  text_name: string,
): Promise<ReferenceCity> {
  const o_json = await apiSendJson<{ data: ReferenceCity }>(
    `/api/v1/cities/${k_city}`,
    'PUT',
    { k_country, text_name },
    'Failed to update city.',
  );
  return o_json.data;
}

/**
 * Deletes a city by primary key.
 *
 * @param k_city City primary key.
 */
export async function deleteCity(k_city: number): Promise<void> {
  await apiDelete(`/api/v1/cities/${k_city}`, 'Failed to delete city.');
}

