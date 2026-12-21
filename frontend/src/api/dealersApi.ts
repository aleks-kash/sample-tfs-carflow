import type { ReferenceCity } from './citiesApi';
import { apiDelete, apiSendJson } from './httpClient';

/**
 * Dealer record returned by `/api/v1/dealers`.
 */
export interface ReferenceDealer {
  k_dealer: number;
  k_city: number;
  text_name: string;
  i_employees: number;
  i_cars_count?: number;
  o_city?: ReferenceCity;
}

/**
 * Creates a new dealer.
 *
 * @param k_city City primary key.
 * @param text_name Dealership name.
 * @param i_employees Employee count.
 * @returns Created dealer record.
 */
export async function createDealer(
  k_city: number,
  text_name: string,
  i_employees: number,
): Promise<ReferenceDealer> {
  const o_json = await apiSendJson<{ data: ReferenceDealer }>(
    '/api/v1/dealers',
    'POST',
    { k_city, text_name, i_employees },
    'Failed to create dealer.',
  );
  return o_json.data;
}

/**
 * Updates an existing dealer.
 *
 * @param k_dealer Dealer primary key.
 * @param k_city City primary key.
 * @param text_name Updated dealership name.
 * @param i_employees Updated employee count.
 * @returns Updated dealer record.
 */
export async function updateDealer(
  k_dealer: number,
  k_city: number,
  text_name: string,
  i_employees: number,
): Promise<ReferenceDealer> {
  const o_json = await apiSendJson<{ data: ReferenceDealer }>(
    `/api/v1/dealers/${k_dealer}`,
    'PUT',
    { k_city, text_name, i_employees },
    'Failed to update dealer.',
  );
  return o_json.data;
}


/**
 * Deletes a dealer by primary key.
 *
 * @param k_dealer Dealer primary key.
 */
export async function deleteDealer(k_dealer: number): Promise<void> {
  await apiDelete(`/api/v1/dealers/${k_dealer}`, 'Failed to delete dealer.');
}
