import type {
  BodySize,
  ChassisCar,
  DealerLocation,
  FuelType,
  ManufacturerInfo,
  PaintKey,
} from '../types/fleet';
import { apiDelete, apiGetJson, apiSendJson } from './httpClient';
import {
  adaptApiCar,
  adaptApiDealer,
  adaptApiManufacturer,
  buildBackendCarPayload,
  buildEnumIdMapsFromMeta,
  createDefaultEnumIdMaps,
  mapUiFuelToBackendId,
  mapUiPaintToBackendColorId,
  mapUiSizeToBackendId,
  stripManufacturerPrefix,
  type ApiCar,
  type ApiCarModel,
  type ApiDealer,
  type ApiFilterMetaResponse,
  type ApiManufacturer,
  type ApiPaginatedResponse,
  type BackendCarWritePayload,
  type EnumIdMaps,
} from './mappers/carMapper';

export { adaptApiCar } from './mappers/carMapper';

/**
 * Server-side paginated cars result.
 */
export interface BackendCarsPage {
  a_cars: ChassisCar[];
  i_current_page: number;
  i_last_page: number;
  i_total: number;
}

/**
 * Query parameters for server-side car filtering and pagination.
 */
export interface BackendCarsQuery {
  a_manufacturers: string[];
  s_dealer_id: string;
  a_body_sizes: BodySize[];
  a_paints: PaintKey[];
  a_fuels: FuelType[];
  text_search: string;
  i_page: number;
  i_per_page: number;
  o_manufacturer_id_by_key: Record<string, number>;
  o_dealer_id_by_key: Record<string, number>;
}

/**
 * Combined fleet dataset loaded from the backend API.
 */
export interface BackendFleetData {
  a_cars: ChassisCar[];
  a_dealers: DealerLocation[];
  a_manufacturers: ManufacturerInfo[];
  o_manufacturer_id_by_key: Record<string, number>;
  o_dealer_id_by_key: Record<string, number>;
}

/**
 * Cached enum ID maps synchronized from `/api/v1/meta/filters`.
 */
let o_active_enum_maps: EnumIdMaps = createDefaultEnumIdMaps();

/**
 * Fetches a server-side filtered and paginated page of cars from Laravel API.
 *
 * @param o_query Filter, search, and pagination parameters.
 * @param o_signal Optional AbortSignal to cancel superseded requests.
 * @returns Adapted page of ChassisCar records with pagination metadata.
 */
export async function fetchBackendCarsPage(
  o_query: BackendCarsQuery,
  o_signal?: AbortSignal,
): Promise<BackendCarsPage> {
  const o_params = new URLSearchParams();
  o_params.set('page', String(o_query.i_page));
  o_params.set('i_per_page', String(o_query.i_per_page));

  for (const s_mfr of o_query.a_manufacturers) {
    const k_mfr = o_query.o_manufacturer_id_by_key[s_mfr.toUpperCase()];
    if (k_mfr) {
      o_params.append('a_manufacturer_keys[]', String(k_mfr));
    }
  }

  if (o_query.s_dealer_id && o_query.s_dealer_id !== 'ALL') {
    const k_dealer = o_query.o_dealer_id_by_key[o_query.s_dealer_id];
    if (k_dealer) {
      o_params.append('a_dealer_keys[]', String(k_dealer));
    }
  }

  for (const s_size of o_query.a_body_sizes) {
    o_params.append('a_size_ids[]', String(mapUiSizeToBackendId(s_size, o_active_enum_maps)));
  }

  for (const s_paint of o_query.a_paints) {
    o_params.append('a_color_ids[]', String(mapUiPaintToBackendColorId(s_paint, o_active_enum_maps)));
  }

  for (const s_fuel of o_query.a_fuels) {
    o_params.append('a_fuel_ids[]', String(mapUiFuelToBackendId(s_fuel, o_active_enum_maps)));
  }

  const text_trimmed = o_query.text_search.trim();
  if (text_trimmed !== '') {
    o_params.set('text_search', text_trimmed);
  }

  const o_json = await apiGetJson<ApiPaginatedResponse<ApiCar>>(
    `/api/v1/cars?${o_params.toString()}`,
    'Failed to load filtered cars from backend API.',
    o_signal,
  );

  return {
    a_cars: o_json.data.map(adaptApiCar),
    i_current_page: o_json.meta?.current_page ?? o_query.i_page,
    i_last_page: o_json.meta?.last_page ?? 1,
    i_total: o_json.meta?.total ?? o_json.data.length,
  };
}

/**
 * Loads initial fleet cars, dealers, manufacturers, and filter enum metadata from Laravel API.
 *
 * @returns Combined adapted fleet dataset.
 */
export async function fetchBackendFleetData(): Promise<BackendFleetData> {
  const [o_cars_json, o_dealers_json, o_mfrs_json, o_meta_result] = await Promise.all([
    apiGetJson<ApiPaginatedResponse<ApiCar>>(
      '/api/v1/cars?i_per_page=100',
      'Failed to load cars from backend API.',
    ),
    apiGetJson<ApiPaginatedResponse<ApiDealer>>(
      '/api/v1/dealers?i_per_page=100',
      'Failed to load dealers from backend API.',
    ),
    apiGetJson<ApiPaginatedResponse<ApiManufacturer>>(
      '/api/v1/manufacturers?i_per_page=100',
      'Failed to load manufacturers from backend API.',
    ),
    apiGetJson<ApiFilterMetaResponse>(
      '/api/v1/meta/filters',
      'Failed to load filter metadata.',
    ).catch(() => null),
  ]);

  if (o_meta_result) {
    o_active_enum_maps = buildEnumIdMapsFromMeta(o_meta_result);
  }

  const a_cars = o_cars_json.data.map(adaptApiCar);

  const o_dealer_id_by_key: Record<string, number> = {};
  const a_dealers: DealerLocation[] = o_dealers_json.data.map((o_dealer) => {
    const o_adapted = adaptApiDealer(o_dealer);
    o_dealer_id_by_key[o_adapted.id] = o_dealer.k_dealer;
    return o_adapted;
  });

  const o_manufacturer_id_by_key: Record<string, number> = {};
  const a_manufacturers: ManufacturerInfo[] = o_mfrs_json.data.map((o_mfr) => {
    const o_adapted = adaptApiManufacturer(o_mfr);
    o_manufacturer_id_by_key[o_adapted.key] = o_mfr.k_manufacturer;
    return o_adapted;
  });

  return {
    a_cars,
    a_dealers,
    a_manufacturers,
    o_manufacturer_id_by_key,
    o_dealer_id_by_key,
  };
}

/**
 * Resolves an existing CarModel key for a manufacturer or creates it via POST `/api/v1/car-models`.
 *
 * @param k_manufacturer Manufacturer primary key.
 * @param text_model_name Model name string.
 * @returns Resolved `k_car_model` primary key.
 */
async function resolveOrCreateCarModelKey(
  k_manufacturer: number,
  text_model_name: string,
): Promise<number> {
  const o_list_json = await apiGetJson<ApiPaginatedResponse<ApiCarModel>>(
    `/api/v1/car-models?k_manufacturer=${k_manufacturer}&i_per_page=100`,
    'Failed to load car models from backend.',
  ).catch(() => null);

  if (o_list_json) {
    const o_found = o_list_json.data.find(
      (o_item) => o_item.text_name.toLowerCase() === text_model_name.toLowerCase(),
    );
    if (o_found) {
      return o_found.k_car_model;
    }
  }

  const o_created = await apiSendJson<{ data: ApiCarModel }>(
    '/api/v1/car-models',
    'POST',
    {
      k_manufacturer,
      text_name: text_model_name,
    },
    'Failed to create car model on backend.',
  );

  return o_created.data.k_car_model;
}

/**
 * Resolves foreign keys and builds the write payload shared by car creation and update.
 *
 * @param o_car UI car payload.
 * @param o_manufacturer_id_by_key Map of uppercase manufacturer names to backend IDs.
 * @param o_dealer_id_by_key Map of UI dealer IDs to backend IDs.
 * @returns Ready-to-send Laravel car write payload.
 */
async function prepareCarWritePayload(
  o_car: Omit<ChassisCar, 'id'>,
  o_manufacturer_id_by_key: Record<string, number>,
  o_dealer_id_by_key: Record<string, number>,
): Promise<BackendCarWritePayload> {
  const k_manufacturer = o_manufacturer_id_by_key[o_car.manufacturer.toUpperCase()];
  if (!k_manufacturer) {
    throw new Error(`Unknown manufacturer "${o_car.manufacturer}".`);
  }

  const k_dealer = o_dealer_id_by_key[o_car.dealerId] ?? null;
  const text_model = stripManufacturerPrefix(o_car.modelName, o_car.manufacturer);
  const k_car_model = await resolveOrCreateCarModelKey(k_manufacturer, text_model);

  return buildBackendCarPayload(o_car, k_car_model, k_dealer, o_active_enum_maps);
}

/**
 * Creates a new car in the Laravel backend and returns the adapted ChassisCar.
 *
 * @param o_car UI car payload.
 * @param o_manufacturer_id_by_key Map of uppercase manufacturer names to backend IDs.
 * @param o_dealer_id_by_key Map of UI dealer IDs to backend IDs.
 * @returns Newly created ChassisCar.
 */
export async function createBackendCar(
  o_car: Omit<ChassisCar, 'id'>,
  o_manufacturer_id_by_key: Record<string, number>,
  o_dealer_id_by_key: Record<string, number>,
): Promise<ChassisCar> {
  const o_payload = await prepareCarWritePayload(
    o_car,
    o_manufacturer_id_by_key,
    o_dealer_id_by_key,
  );
  const o_json = await apiSendJson<{ data: ApiCar }>(
    '/api/v1/cars',
    'POST',
    o_payload,
    'Failed to create car on backend.',
  );
  return adaptApiCar(o_json.data);
}

/**
 * Updates an existing car in the Laravel backend and returns the adapted ChassisCar.
 *
 * @param k_car Backend car primary key.
 * @param o_car UI car payload.
 * @param o_manufacturer_id_by_key Map of uppercase manufacturer names to backend IDs.
 * @param o_dealer_id_by_key Map of UI dealer IDs to backend IDs.
 * @returns Updated ChassisCar.
 */
export async function updateBackendCar(
  k_car: number,
  o_car: Omit<ChassisCar, 'id'>,
  o_manufacturer_id_by_key: Record<string, number>,
  o_dealer_id_by_key: Record<string, number>,
): Promise<ChassisCar> {
  const o_payload = await prepareCarWritePayload(
    o_car,
    o_manufacturer_id_by_key,
    o_dealer_id_by_key,
  );
  const o_json = await apiSendJson<{ data: ApiCar }>(
    `/api/v1/cars/${k_car}`,
    'PUT',
    o_payload,
    'Failed to update car on backend.',
  );
  return adaptApiCar(o_json.data);
}

/**
 * Deletes a car from the Laravel backend.
 *
 * @param k_car Backend car primary key.
 */
export async function deleteBackendCar(k_car: number): Promise<void> {
  await apiDelete(`/api/v1/cars/${k_car}`, 'Failed to delete car on backend.');
}
