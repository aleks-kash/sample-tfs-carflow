import type {
  BodySize,
  ChassisCar,
  DealerLocation,
  FuelType,
  ManufacturerInfo,
  PaintKey,
  SilhouetteVariant,
} from '../types/fleet';

/**
 * Raw country object returned by the Laravel API.
 */
interface ApiCountry {
  k_country: number;
  text_name: string;
  s_code: string;
}

/**
 * Raw city object returned by the Laravel API.
 */
interface ApiCity {
  k_city: number;
  k_country: number;
  text_name: string;
  o_country?: ApiCountry;
}

/**
 * Raw manufacturer object returned by the Laravel API.
 */
interface ApiManufacturer {
  k_manufacturer: number;
  k_country: number;
  text_name: string;
  o_country?: ApiCountry;
}

/**
 * Raw car model object returned by the Laravel API.
 */
interface ApiCarModel {
  k_car_model: number;
  k_manufacturer: number;
  text_name: string;
  o_manufacturer?: ApiManufacturer;
}

/**
 * Raw dealer object returned by the Laravel API.
 */
interface ApiDealer {
  k_dealer: number;
  k_city: number;
  text_name: string;
  i_employees?: number;
  i_cars_count?: number;
  o_city?: ApiCity;
}

/**
 * Raw car object returned by the Laravel API.
 */
interface ApiCar {
  k_car: number;
  k_car_model: number;
  k_dealer: number | null;
  id_size: number;
  sid_size: string;
  id_color: number;
  sid_color: string;
  id_fuel: number;
  sid_fuel: string;
  i_year: number;
  m_price: string;
  o_car_model?: ApiCarModel;
  o_dealer?: ApiDealer | null;
}

/**
 * Paginated Laravel API response envelope.
 */
interface ApiPaginatedResponse<T> {
  data: T[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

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
 * Maps a backend color SID to the closest heritage PaintKey, hex, and label.
 *
 * @param text_color Raw color string from backend.
 * @returns Paint mapping object.
 */
function mapBackendColor(text_color: string): {
  s_paint_key: PaintKey;
  s_paint_hex: string;
  text_paint_label: string;
} {
  const s_lower = text_color.trim().toLowerCase();
  if (s_lower.includes('green')) {
    return { s_paint_key: 'Irish Green', s_paint_hex: '#1E5B37', text_paint_label: text_color };
  }
  if (s_lower.includes('red')) {
    return { s_paint_key: 'Guards Red', s_paint_hex: '#C42E24', text_paint_label: text_color };
  }
  if (s_lower.includes('blue')) {
    return { s_paint_key: 'Gulf Blue', s_paint_hex: '#59829C', text_paint_label: text_color };
  }
  if (s_lower.includes('white')) {
    return { s_paint_key: 'Grand Prix White', s_paint_hex: '#ECE6D6', text_paint_label: text_color };
  }
  if (s_lower.includes('black')) {
    return { s_paint_key: 'Onyx Black', s_paint_hex: '#1F2327', text_paint_label: text_color };
  }
  return { s_paint_key: 'Slate Gray', s_paint_hex: '#6F777E', text_paint_label: text_color };
}

/**
 * Dynamic enum ID maps populated from `/api/v1/meta/filters`.
 */
const o_size_id_by_sid: Record<string, number> = {
  SMALL: 1,
  COMPACT: 2,
  MIDSIZE: 3,
  FULLSIZE: 4,
  SUV: 5,
  TRUCK: 6,
};

const o_color_id_by_sid: Record<string, number> = {
  BLACK: 1,
  BLUE: 2,
  GRAY: 3,
  GREEN: 4,
  RED: 5,
  SILVER: 6,
  WHITE: 7,
};

const o_fuel_id_by_sid: Record<string, number> = {
  PETROL: 1,
  DIESEL: 2,
  ELECTRIC: 3,
  HYBRID: 4,
  LPG: 5,
};

/**
 * Metadata envelope returned by `/api/v1/meta/filters`.
 */
interface ApiFilterMetaResponse {
  a_sizes?: Array<{ id_size: number; sid_size: string }>;
  a_colors?: Array<{ id_color: number; sid_color: string }>;
  a_fuels?: Array<{ id_fuel: number; sid_fuel: string }>;
}

/**
 * Maps a heritage PaintKey back to a backend CarColor numeric ID using meta/filters.
 *
 * @param s_paint_key UI paint key.
 * @returns Backend CarColor numeric ID.
 */
function mapUiPaintToBackendColorId(s_paint_key: PaintKey): number {
  switch (s_paint_key) {
    case 'Onyx Black':
      return o_color_id_by_sid.BLACK ?? 1;
    case 'Gulf Blue':
      return o_color_id_by_sid.BLUE ?? 2;
    case 'Slate Gray':
      return o_color_id_by_sid.GRAY ?? 3;
    case 'Irish Green':
      return o_color_id_by_sid.GREEN ?? 4;
    case 'Guards Red':
      return o_color_id_by_sid.RED ?? 5;
    case 'Grand Prix White':
      return o_color_id_by_sid.WHITE ?? 7;
    default:
      return o_color_id_by_sid.SILVER ?? 6;
  }
}

/**
 * Maps a backend car size SID to the UI BodySize and SilhouetteVariant.
 *
 * @param s_size Backend size string.
 * @returns Mapped UI body size and silhouette variant.
 */
function mapBackendSize(s_size: string): {
  s_body_size: BodySize;
  s_silhouette: SilhouetteVariant;
} {
  const s_lower = s_size.trim().toLowerCase();
  if (s_lower === 'suv') {
    return { s_body_size: 'SUV', s_silhouette: 'suv-modern' };
  }
  if (s_lower === 'truck') {
    return { s_body_size: 'TRUCK', s_silhouette: 'pickup-truck' };
  }
  if (s_lower === 'van') {
    return { s_body_size: 'VAN', s_silhouette: 'utility-van' };
  }
  if (s_lower === 'midsize' || s_lower === 'fullsize' || s_lower === 'sedan') {
    return { s_body_size: 'SEDAN', s_silhouette: 'sedan-fastback' };
  }
  return { s_body_size: 'COMPACT', s_silhouette: 'compact-hatch' };
}

/**
 * Maps a UI BodySize to a backend CarSize numeric ID using meta/filters.
 *
 * @param s_body_size UI body size.
 * @returns Backend CarSize numeric ID.
 */
function mapUiSizeToBackendId(s_body_size: BodySize): number {
  switch (s_body_size) {
    case 'SUV':
      return o_size_id_by_sid.SUV ?? 5;
    case 'TRUCK':
      return o_size_id_by_sid.TRUCK ?? 6;
    case 'SEDAN':
      return o_size_id_by_sid.MIDSIZE ?? 3;
    case 'VAN':
      return o_size_id_by_sid.FULLSIZE ?? 4;
    case 'COMPACT':
    default:
      return o_size_id_by_sid.COMPACT ?? 2;
  }
}

/**
 * Maps a UI FuelType to a backend CarFuel numeric ID using meta/filters.
 *
 * @param s_fuel UI fuel type.
 * @returns Backend CarFuel numeric ID.
 */
function mapUiFuelToBackendId(s_fuel: FuelType): number {
  switch (s_fuel) {
    case 'DIESEL':
      return o_fuel_id_by_sid.DIESEL ?? 2;
    case 'ELECTRIC':
      return o_fuel_id_by_sid.ELECTRIC ?? 3;
    case 'HYBRID':
      return o_fuel_id_by_sid.HYBRID ?? 4;
    case 'PETROL':
    default:
      return o_fuel_id_by_sid.PETROL ?? 1;
  }
}

/**
 * Maps a backend fuel SID to a UI FuelType.
 *
 * @param s_fuel Backend fuel string.
 * @returns UI FuelType value.
 */
function mapBackendFuel(s_fuel: string): FuelType {
  const s_upper = s_fuel.trim().toUpperCase();
  if (s_upper === 'DIESEL') return 'DIESEL';
  if (s_upper === 'ELECTRIC') return 'ELECTRIC';
  if (s_upper === 'HYBRID') return 'HYBRID';
  return 'PETROL';
}

/**
 * Maps an ISO country code to a geographic region.
 *
 * @param s_code Uppercase ISO country code.
 * @returns Geographic region label.
 */
function mapCodeToRegion(s_code: string): 'Europe' | 'North America' | 'Asia-Pacific' {
  const s_upper = s_code.toUpperCase();
  if (s_upper === 'US' || s_upper === 'CA') return 'North America';
  if (s_upper === 'JP' || s_upper === 'KR') return 'Asia-Pacific';
  return 'Europe';
}

/**
 * Converts a raw backend ApiCar into the UI ChassisCar model.
 *
 * @param o_car Raw API car object.
 * @returns Adapted ChassisCar object.
 */
export function adaptApiCar(o_car: ApiCar): ChassisCar {
  const o_mfr = o_car.o_car_model?.o_manufacturer;
  const text_mfr_name = (o_mfr?.text_name ?? 'UNKNOWN').toUpperCase();
  const text_model_name = (o_car.o_car_model?.text_name ?? `MODEL ${o_car.k_car_model}`).toUpperCase();
  const text_origin = (o_mfr?.o_country?.text_name ?? 'GLOBAL').toUpperCase();
  const o_paint = mapBackendColor(o_car.sid_color);
  const o_size = mapBackendSize(o_car.sid_size);
  const s_fuel = mapBackendFuel(o_car.sid_fuel);
  const s_code = o_car.o_dealer?.o_city?.o_country?.s_code ?? o_mfr?.o_country?.s_code ?? 'EU';
  const s_padded = String(o_car.k_car).padStart(3, '0');

  return {
    id: `car-${o_car.k_car}`,
    backendId: o_car.k_car,
    manufacturerId: o_mfr?.k_manufacturer,
    dealerBackendId: o_car.k_dealer,
    price: o_car.m_price,
    chassisNumber: s_padded,
    modelName: `${text_mfr_name} ${text_model_name}`,
    manufacturer: text_mfr_name,
    origin: text_origin,
    bodySize: o_size.s_body_size,
    silhouette: o_size.s_silhouette,
    paintKey: o_paint.s_paint_key,
    paintLabel: o_paint.text_paint_label,
    paintHex: o_paint.s_paint_hex,
    fuel: s_fuel,
    dealerId: o_car.k_dealer ? `dealer-${o_car.k_dealer}` : 'unassigned',
    dealerName: o_car.o_dealer ? o_car.o_dealer.text_name.toUpperCase() : 'CENTRAL DEPOT',
    dealerCity: o_car.o_dealer?.o_city
      ? `${o_car.o_dealer.o_city.text_name.toUpperCase()}, ${s_code}`
      : 'UNASSIGNED',
    chassisId: `${s_code}-${o_car.i_year}-${s_padded}`,
    status: o_car.k_dealer ? 'IN STOCK · INSPECTED' : 'IN TRANSIT',
    liveryPrimary: '#1A5634',
    liverySecondary: '#D6632A',
    year: o_car.i_year,
    mileageKm: Math.max(0, (2026 - o_car.i_year) * 1200),
    notes: `Listed price: $${o_car.m_price} · Fuel: ${o_car.sid_fuel} · Size: ${o_car.sid_size}`,
  };
}

/**
 * Fetches a server-side filtered and paginated page of cars from Laravel API.
 *
 * @param o_query Filter, search, and pagination parameters.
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
    o_params.append('a_size_ids[]', String(mapUiSizeToBackendId(s_size)));
  }

  for (const s_paint of o_query.a_paints) {
    o_params.append('a_color_ids[]', String(mapUiPaintToBackendColorId(s_paint)));
  }

  for (const s_fuel of o_query.a_fuels) {
    o_params.append('a_fuel_ids[]', String(mapUiFuelToBackendId(s_fuel)));
  }

  const text_trimmed = o_query.text_search.trim();
  if (text_trimmed !== '') {
    o_params.set('text_search', text_trimmed);
  }

  const o_res = await fetch(`/api/v1/cars?${o_params.toString()}`, {
    headers: { Accept: 'application/json' },
    signal: o_signal,
  });

  if (!o_res.ok) {
    throw new Error('Failed to load filtered cars from backend API.');
  }

  const o_json = (await o_res.json()) as ApiPaginatedResponse<ApiCar>;

  return {
    a_cars: o_json.data.map(adaptApiCar),
    i_current_page: o_json.meta?.current_page ?? o_query.i_page,
    i_last_page: o_json.meta?.last_page ?? 1,
    i_total: o_json.meta?.total ?? o_json.data.length,
  };
}

/**
 * Loads all cars, dealers, and manufacturers from the Laravel backend API.
 *
 * @returns Combined adapted fleet dataset.
 */
export async function fetchBackendFleetData(): Promise<BackendFleetData> {
  const [o_cars_res, o_dealers_res, o_mfrs_res, o_meta_res] = await Promise.all([
    fetch('/api/v1/cars?i_per_page=100'),
    fetch('/api/v1/dealers?i_per_page=100'),
    fetch('/api/v1/manufacturers?i_per_page=100'),
    fetch('/api/v1/meta/filters'),
  ]);

  if (!o_cars_res.ok || !o_dealers_res.ok || !o_mfrs_res.ok) {
    throw new Error('Failed to load fleet data from backend API.');
  }

  if (o_meta_res.ok) {
    const o_meta = (await o_meta_res.json()) as ApiFilterMetaResponse;
    for (const o_item of o_meta.a_sizes ?? []) {
      o_size_id_by_sid[o_item.sid_size.toUpperCase()] = o_item.id_size;
    }
    for (const o_item of o_meta.a_colors ?? []) {
      o_color_id_by_sid[o_item.sid_color.toUpperCase()] = o_item.id_color;
    }
    for (const o_item of o_meta.a_fuels ?? []) {
      o_fuel_id_by_sid[o_item.sid_fuel.toUpperCase()] = o_item.id_fuel;
    }
  }

  const o_cars_json = (await o_cars_res.json()) as ApiPaginatedResponse<ApiCar>;
  const o_dealers_json = (await o_dealers_res.json()) as ApiPaginatedResponse<ApiDealer>;
  const o_mfrs_json = (await o_mfrs_res.json()) as ApiPaginatedResponse<ApiManufacturer>;

  const a_cars = o_cars_json.data.map(adaptApiCar);

  const o_dealer_id_by_key: Record<string, number> = {};
  const a_dealers: DealerLocation[] = o_dealers_json.data.map((o_d) => {
    const s_key = `dealer-${o_d.k_dealer}`;
    o_dealer_id_by_key[s_key] = o_d.k_dealer;
    const s_code = o_d.o_city?.o_country?.s_code ?? 'EU';
    const text_city_name = o_d.o_city?.text_name ?? 'UNKNOWN';
    return {
      id: s_key,
      name: o_d.text_name.toUpperCase(),
      city: `${text_city_name.toUpperCase()}, ${s_code}`,
      countryCode: s_code,
      region: mapCodeToRegion(s_code),
      capacity: Math.max(20, (o_d.i_employees ?? 15) * 2),
      baseStock: o_d.i_cars_count ?? 0,
      leadName: `${o_d.i_employees ?? 15} Staff`,
      auditGrade: 'A',
      established: 2015,
    };
  });

  const o_manufacturer_id_by_key: Record<string, number> = {};
  const a_manufacturers: ManufacturerInfo[] = o_mfrs_json.data.map((o_m) => {
    const s_key = o_m.text_name.toUpperCase();
    o_manufacturer_id_by_key[s_key] = o_m.k_manufacturer;
    const text_origin = o_m.o_country?.text_name ?? 'Global';
    return {
      key: s_key,
      name: o_m.text_name,
      origin: text_origin,
      founded: 1937,
      liveryPrimary: '#1A5634',
      liverySecondary: '#D6632A',
      specialty: `${text_origin} Automotive Division`,
    };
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
 * Resolves an existing CarModel key for a manufacturer or creates it via POST /api/v1/car-models.
 *
 * @param k_manufacturer Manufacturer primary key.
 * @param text_model_name Model name string.
 * @returns Resolved `k_car_model` primary key.
 */
async function resolveOrCreateCarModelKey(
  k_manufacturer: number,
  text_model_name: string,
): Promise<number> {
  const o_list_res = await fetch(`/api/v1/car-models?k_manufacturer=${k_manufacturer}&i_per_page=100`);
  if (o_list_res.ok) {
    const o_list_json = (await o_list_res.json()) as ApiPaginatedResponse<ApiCarModel>;
    const o_found = o_list_json.data.find(
      (o_item) => o_item.text_name.toLowerCase() === text_model_name.toLowerCase(),
    );
    if (o_found) {
      return o_found.k_car_model;
    }
  }

  const o_create_res = await fetch('/api/v1/car-models', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      k_manufacturer,
      text_name: text_model_name,
    }),
  });

  if (!o_create_res.ok) {
    throw new Error('Failed to create car model on backend.');
  }

  const o_created = (await o_create_res.json()) as { data: ApiCarModel };
  return o_created.data.k_car_model;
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
  const i_first_mfr_id = Object.values(o_manufacturer_id_by_key)[0] ?? 1;
  const k_manufacturer = o_manufacturer_id_by_key[o_car.manufacturer.toUpperCase()] ?? i_first_mfr_id;
  const k_dealer = o_dealer_id_by_key[o_car.dealerId] ?? null;
  const text_model =
    o_car.modelName.replace(new RegExp(`^${o_car.manufacturer}\\s+`, 'i'), '').trim() ||
    o_car.modelName;

  const k_car_model = await resolveOrCreateCarModelKey(k_manufacturer, text_model);

  const o_res = await fetch('/api/v1/cars', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      k_car_model,
      k_dealer,
      id_size: mapUiSizeToBackendId(o_car.bodySize),
      id_color: mapUiPaintToBackendColorId(o_car.paintKey),
      id_fuel: mapUiFuelToBackendId(o_car.fuel),
      i_year: o_car.year,
      m_price: o_car.price ?? '45000.00',
    }),
  });

  if (!o_res.ok) {
    throw new Error('Failed to create car on backend.');
  }

  const o_json = (await o_res.json()) as { data: ApiCar };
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
  const i_first_mfr_id = Object.values(o_manufacturer_id_by_key)[0] ?? 1;
  const k_manufacturer = o_manufacturer_id_by_key[o_car.manufacturer.toUpperCase()] ?? i_first_mfr_id;
  const k_dealer = o_dealer_id_by_key[o_car.dealerId] ?? null;
  const text_model =
    o_car.modelName.replace(new RegExp(`^${o_car.manufacturer}\\s+`, 'i'), '').trim() ||
    o_car.modelName;

  const k_car_model = await resolveOrCreateCarModelKey(k_manufacturer, text_model);

  const o_res = await fetch(`/api/v1/cars/${k_car}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      k_car_model,
      k_dealer,
      id_size: mapUiSizeToBackendId(o_car.bodySize),
      id_color: mapUiPaintToBackendColorId(o_car.paintKey),
      id_fuel: mapUiFuelToBackendId(o_car.fuel),
      i_year: o_car.year,
      m_price: o_car.price ?? '45000.00',
    }),
  });

  if (!o_res.ok) {
    throw new Error('Failed to update car on backend.');
  }

  const o_json = (await o_res.json()) as { data: ApiCar };
  return adaptApiCar(o_json.data);
}

/**
 * Deletes a car from the Laravel backend.
 *
 * @param k_car Backend car primary key.
 */
export async function deleteBackendCar(k_car: number): Promise<void> {
  const o_res = await fetch(`/api/v1/cars/${k_car}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });

  if (!o_res.ok) {
    throw new Error('Failed to delete car on backend.');
  }
}
