import { fetchCarModels, type ReferenceCarModel } from './carModelsApi';
import { fetchCities, type ReferenceCity } from './citiesApi';
import { fetchCountries, type ReferenceCountry } from './countriesApi';
import { fetchManufacturers, type ReferenceManufacturer } from './manufacturersApi';

/**
 * Loads all countries, cities, manufacturers, and car models in parallel for the Settings catalog manager.
 *
 * @returns Combined reference lists.
 */
export async function fetchAllReferences(): Promise<{
  a_countries: ReferenceCountry[];
  a_cities: ReferenceCity[];
  a_manufacturers: ReferenceManufacturer[];
  a_car_models: ReferenceCarModel[];
}> {
  const [a_countries, a_cities, a_manufacturers, a_car_models] = await Promise.all([
    fetchCountries(),
    fetchCities(),
    fetchManufacturers(),
    fetchCarModels(),
  ]);

  return {
    a_countries,
    a_cities,
    a_manufacturers,
    a_car_models,
  };
}
