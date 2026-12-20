import { apiDelete, apiGetJson, apiSendJson } from './httpClient';
import type { ReferenceManufacturer } from './manufacturersApi';

/**
 * Car model reference record from `/api/v1/car-models`.
 */
export interface ReferenceCarModel {
  k_car_model: number;
  k_manufacturer: number;
  text_name: string;
  o_manufacturer?: ReferenceManufacturer;
  i_cars_count?: number;
}

/**
 * Loads the list of car models from Laravel API v1.
 *
 * @returns Array of car model reference records.
 */
export async function fetchCarModels(): Promise<ReferenceCarModel[]> {
  const o_json = await apiGetJson<{ data: ReferenceCarModel[] }>(
    '/api/v1/car-models?i_per_page=100',
    'Failed to load car models.',
  );
  return o_json.data;
}

/**
 * Creates a new car model for a manufacturer.
 *
 * @param k_manufacturer Parent manufacturer primary key.
 * @param text_name Model name.
 * @returns Created car model record.
 */
export async function createCarModel(
  k_manufacturer: number,
  text_name: string,
): Promise<ReferenceCarModel> {
  const o_json = await apiSendJson<{ data: ReferenceCarModel }>(
    '/api/v1/car-models',
    'POST',
    { k_manufacturer, text_name },
    'Failed to create car model.',
  );
  return o_json.data;
}

/**
 * Updates an existing car model.
 *
 * @param k_car_model CarModel primary key.
 * @param k_manufacturer Parent manufacturer primary key.
 * @param text_name Updated model name.
 * @returns Updated car model record.
 */
export async function updateCarModel(
  k_car_model: number,
  k_manufacturer: number,
  text_name: string,
): Promise<ReferenceCarModel> {
  const o_json = await apiSendJson<{ data: ReferenceCarModel }>(
    `/api/v1/car-models/${k_car_model}`,
    'PUT',
    { k_manufacturer, text_name },
    'Failed to update car model.',
  );
  return o_json.data;
}

/**
 * Deletes a car model by primary key.
 *
 * @param k_car_model CarModel primary key.
 */
export async function deleteCarModel(k_car_model: number): Promise<void> {
  await apiDelete(`/api/v1/car-models/${k_car_model}`, 'Failed to delete car model.');
}

