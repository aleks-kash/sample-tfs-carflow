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
 * Manufacturer summary for car model assignment.
 */
export interface ReferenceManufacturer {
  k_manufacturer: number;
  k_country: number;
  text_name: string;
  o_country?: ReferenceCountry;
}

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
 * Loads only the list of countries from Laravel API v1.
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
 * Loads only the list of cities (with nested countries) from Laravel API v1.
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
 * Loads all countries, cities, manufacturers, and car models from Laravel API v1.
 *
 * @returns Combined reference lists.
 */
export async function fetchAllReferences(): Promise<{
  a_countries: ReferenceCountry[];
  a_cities: ReferenceCity[];
  a_manufacturers: ReferenceManufacturer[];
  a_car_models: ReferenceCarModel[];
}> {
  const [o_c_json, o_ci_json, o_m_json, o_cm_json] = await Promise.all([
    apiGetJson<{ data: ReferenceCountry[] }>(
      '/api/v1/countries?i_per_page=100',
      'Failed to load countries.',
    ),
    apiGetJson<{ data: ReferenceCity[] }>(
      '/api/v1/cities?i_per_page=100',
      'Failed to load cities.',
    ),
    apiGetJson<{ data: ReferenceManufacturer[] }>(
      '/api/v1/manufacturers?i_per_page=100',
      'Failed to load manufacturers.',
    ),
    apiGetJson<{ data: ReferenceCarModel[] }>(
      '/api/v1/car-models?i_per_page=100',
      'Failed to load car models.',
    ),
  ]);

  return {
    a_countries: o_c_json.data,
    a_cities: o_ci_json.data,
    a_manufacturers: o_m_json.data,
    a_car_models: o_cm_json.data,
  };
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
 * Deletes a car model by primary key.
 *
 * @param k_car_model CarModel primary key.
 */
export async function deleteCarModel(k_car_model: number): Promise<void> {
  await apiDelete(`/api/v1/car-models/${k_car_model}`, 'Failed to delete car model.');
}
