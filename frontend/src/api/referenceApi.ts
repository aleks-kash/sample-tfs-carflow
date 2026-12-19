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
 * Extracts a human-readable error message from a failed Laravel JSON response.
 *
 * @param o_res Failed HTTP response.
 * @param text_fallback Default error message.
 * @returns Extracted error string.
 */
async function extractApiError(o_res: Response, text_fallback: string): Promise<string> {
  try {
    const o_body = (await o_res.json()) as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    if (o_body.errors) {
      const a_first = Object.values(o_body.errors)[0];
      if (a_first && a_first[0]) {
        return a_first[0];
      }
    }
    if (o_body.message) {
      return o_body.message;
    }
  } catch {
    // Fallback when body is not JSON
  }
  return text_fallback;
}

/**
 * Loads only the list of countries from Laravel API v1.
 *
 * @returns Array of country reference records.
 */
export async function fetchCountries(): Promise<ReferenceCountry[]> {
  const o_res = await fetch('/api/v1/countries?i_per_page=100', {
    headers: { Accept: 'application/json' },
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to load countries.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceCountry[] };
  return o_json.data;
}

/**
 * Loads only the list of cities (with nested countries) from Laravel API v1.
 *
 * @returns Array of city reference records.
 */
export async function fetchCities(): Promise<ReferenceCity[]> {
  const o_res = await fetch('/api/v1/cities?i_per_page=100', {
    headers: { Accept: 'application/json' },
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to load cities.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceCity[] };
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
  const [o_c_res, o_ci_res, o_m_res, o_cm_res] = await Promise.all([
    fetch('/api/v1/countries?i_per_page=100', { headers: { Accept: 'application/json' } }),
    fetch('/api/v1/cities?i_per_page=100', { headers: { Accept: 'application/json' } }),
    fetch('/api/v1/manufacturers?i_per_page=100', { headers: { Accept: 'application/json' } }),
    fetch('/api/v1/car-models?i_per_page=100', { headers: { Accept: 'application/json' } }),
  ]);

  if (!o_c_res.ok || !o_ci_res.ok || !o_m_res.ok || !o_cm_res.ok) {
    throw new Error('Failed to load reference catalogs from backend.');
  }

  const o_c_json = (await o_c_res.json()) as { data: ReferenceCountry[] };
  const o_ci_json = (await o_ci_res.json()) as { data: ReferenceCity[] };
  const o_m_json = (await o_m_res.json()) as { data: ReferenceManufacturer[] };
  const o_cm_json = (await o_cm_res.json()) as { data: ReferenceCarModel[] };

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
  const o_res = await fetch('/api/v1/countries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ text_name, s_code }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to create country.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceCountry };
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
  const o_res = await fetch(`/api/v1/countries/${k_country}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ text_name, s_code }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to update country.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceCountry };
  return o_json.data;
}

/**
 * Deletes a country by primary key.
 *
 * @param k_country Country primary key.
 */
export async function deleteCountry(k_country: number): Promise<void> {
  const o_res = await fetch(`/api/v1/countries/${k_country}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to delete country.'));
  }
}

/**
 * Creates a new city within a country.
 *
 * @param k_country Parent country primary key.
 * @param text_name City name.
 * @returns Created city record.
 */
export async function createCity(k_country: number, text_name: string): Promise<ReferenceCity> {
  const o_res = await fetch('/api/v1/cities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ k_country, text_name }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to create city.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceCity };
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
  const o_res = await fetch(`/api/v1/cities/${k_city}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ k_country, text_name }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to update city.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceCity };
  return o_json.data;
}

/**
 * Deletes a city by primary key.
 *
 * @param k_city City primary key.
 */
export async function deleteCity(k_city: number): Promise<void> {
  const o_res = await fetch(`/api/v1/cities/${k_city}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to delete city.'));
  }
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
  const o_res = await fetch('/api/v1/car-models', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ k_manufacturer, text_name }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to create car model.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceCarModel };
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
  const o_res = await fetch(`/api/v1/car-models/${k_car_model}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ k_manufacturer, text_name }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to update car model.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceCarModel };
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
  const o_res = await fetch('/api/v1/manufacturers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ k_country, text_name }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to create manufacturer.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceManufacturer };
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
  const o_res = await fetch(`/api/v1/manufacturers/${k_manufacturer}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ k_country, text_name }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to update manufacturer.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceManufacturer };
  return o_json.data;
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
  const o_res = await fetch('/api/v1/dealers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ k_city, text_name, i_employees }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to create dealer.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceDealer };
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
  const o_res = await fetch(`/api/v1/dealers/${k_dealer}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ k_city, text_name, i_employees }),
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to update dealer.'));
  }
  const o_json = (await o_res.json()) as { data: ReferenceDealer };
  return o_json.data;
}

/**
 * Deletes a car model by primary key.
 *
 * @param k_car_model CarModel primary key.
 */
export async function deleteCarModel(k_car_model: number): Promise<void> {
  const o_res = await fetch(`/api/v1/car-models/${k_car_model}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, 'Failed to delete car model.'));
  }
}

