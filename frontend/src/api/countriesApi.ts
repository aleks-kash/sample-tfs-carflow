import { apiDelete, apiGetJson, apiSendJson } from './httpClient';

/**
 * Country reference record from `/api/v1/countries`.
 */
export interface ReferenceCountry {
  k_country: number;
  text_name: string;
  s_code: string;
  i_cities_count?: number;
  i_manufacturers_count?: number;
}

/**
 * Loads the list of countries from Laravel API v1.
 *
 * @returns Array of country reference records.
 */
export async function fetchCountries(): Promise<ReferenceCountry[]> {
  const o_json = await apiGetJson<{ data: ReferenceCountry[] }>(
    '/api/v1/countries?i_per_page=100',
    'Failed to load countries.',
  );
  return o_json.data;
}

/**
 * Creates a new country.
 *
 * @param text_name Country name.
 * @param s_code ISO code.
 * @returns Created country record.
 */
export async function createCountry(text_name: string, s_code: string): Promise<ReferenceCountry> {
  const o_json = await apiSendJson<{ data: ReferenceCountry }>(
    '/api/v1/countries',
    'POST',
    { text_name, s_code },
    'Failed to create country.',
  );
  return o_json.data;
}

/**
 * Updates an existing country.
 *
 * @param k_country Country primary key.
 * @param text_name Updated country name.
 * @param s_code Updated ISO code.
 * @returns Updated country record.
 */
export async function updateCountry(
  k_country: number,
  text_name: string,
  s_code: string,
): Promise<ReferenceCountry> {
  const o_json = await apiSendJson<{ data: ReferenceCountry }>(
    `/api/v1/countries/${k_country}`,
    'PUT',
    { text_name, s_code },
    'Failed to update country.',
  );
  return o_json.data;
}

/**
 * Deletes a country by primary key.
 *
 * @param k_country Country primary key.
 */
export async function deleteCountry(k_country: number): Promise<void> {
  await apiDelete(`/api/v1/countries/${k_country}`, 'Failed to delete country.');
}

