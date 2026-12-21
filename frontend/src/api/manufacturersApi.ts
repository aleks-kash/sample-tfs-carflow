import type { ReferenceCountry } from './countriesApi';
import { apiDelete, apiGetJson, apiSendJson } from './httpClient';

/**
 * Manufacturer reference record from `/api/v1/manufacturers`.
 */
export interface ReferenceManufacturer {
  k_manufacturer: number;
  k_country: number;
  text_name: string;
  o_country?: ReferenceCountry;
}

/**
 * Loads the list of manufacturers from Laravel API v1.
 *
 * @returns Array of manufacturer reference records.
 */
export async function fetchManufacturers(): Promise<ReferenceManufacturer[]> {
  const o_json = await apiGetJson<{ data: ReferenceManufacturer[] }>(
    '/api/v1/manufacturers?i_per_page=100',
    'Failed to load manufacturers.',
  );
  return o_json.data;
}

/**
 * Creates a new manufacturer.
 *
 * @param k_country Country primary key.
 * @param text_name Manufacturer name.
 * @returns Created manufacturer record.
 */
export async function createManufacturer(
  k_country: number,
  text_name: string,
): Promise<ReferenceManufacturer> {
  const o_json = await apiSendJson<{ data: ReferenceManufacturer }>(
    '/api/v1/manufacturers',
    'POST',
    { k_country, text_name },
    'Failed to create manufacturer.',
  );
  return o_json.data;
}

/**
 * Updates an existing manufacturer.
 *
 * @param k_manufacturer Manufacturer primary key.
 * @param k_country Country primary key.
 * @param text_name Updated manufacturer name.
 * @returns Updated manufacturer record.
 */
export async function updateManufacturer(
  k_manufacturer: number,
  k_country: number,
  text_name: string,
): Promise<ReferenceManufacturer> {
  const o_json = await apiSendJson<{ data: ReferenceManufacturer }>(
    `/api/v1/manufacturers/${k_manufacturer}`,
    'PUT',
    { k_country, text_name },
    'Failed to update manufacturer.',
  );
  return o_json.data;
}


/**
 * Deletes a manufacturer by primary key.
 *
 * @param k_manufacturer Manufacturer primary key.
 */
export async function deleteManufacturer(k_manufacturer: number): Promise<void> {
  await apiDelete(`/api/v1/manufacturers/${k_manufacturer}`, 'Failed to delete manufacturer.');
}
