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
 * Raw manufacturer object returned by the Laravel API.
 */
interface ApiManufacturer {
  id: number;
  name: string;
  country: string;
}

/**
 * Raw dealer object returned by the Laravel API.
 */
interface ApiDealer {
  id: number;
  name: string;
  city: string;
  country: string;
  employees_count?: number;
  cars_count?: number;
}

/**
 * Raw car object returned by the Laravel API.
 */
interface ApiCar {
  id: number;
  manufacturer_id: number;
  dealer_id: number | null;
  model: string;
  size: string;
  color: string;
  fuel: string;
  year: number;
  price: string;
  manufacturer?: ApiManufacturer;
  dealer?: ApiDealer | null;
}

/**
 * Paginated Laravel API response envelope.
 */
interface ApiPaginatedResponse<T> {
  data: T[];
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
 * Maps a backend color name to the closest heritage PaintKey, hex, and label.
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
 * Maps a heritage PaintKey back to a backend color name.
 *
 * @param s_paint_key UI paint key.
 * @returns Backend color string.
 */
function mapUiPaintToBackendColor(s_paint_key: PaintKey): string {
  switch (s_paint_key) {
    case 'Irish Green':
      return 'Green';
    case 'Guards Red':
      return 'Red';
    case 'Gulf Blue':
      return 'Blue';
    case 'Grand Prix White':
      return 'White';
    case 'Onyx Black':
      return 'Black';
    case 'Slate Gray':
    default:
      return 'Silver';
  }
}

/**
 * Maps a backend car size enum to the UI BodySize and SilhouetteVariant.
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
 * Maps a UI BodySize to a valid backend car size enum.
 *
 * @param s_body_size UI body size.
 * @returns Backend size enum string.
 */
function mapUiSizeToBackend(s_body_size: BodySize): string {
  switch (s_body_size) {
    case 'SUV':
      return 'suv';
    case 'TRUCK':
      return 'truck';
    case 'SEDAN':
      return 'midsize';
    case 'VAN':
      return 'fullsize';
    case 'COMPACT':
    default:
      return 'compact';
  }
}

/**
 * Maps a backend fuel enum to a UI FuelType.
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
 * Maps a backend country name to a 2-letter region code and geographic region.
 *
 * @param text_country Country name.
 * @returns Country code and region.
 */
function mapCountryRegion(text_country: string): {
  s_code: string;
  s_region: 'Europe' | 'North America' | 'Asia-Pacific';
} {
  const s_lower = text_country.toLowerCase();
  if (s_lower.includes('united states') || s_lower.includes('usa')) {
    return { s_code: 'US', s_region: 'North America' };
  }
  if (s_lower.includes('canada')) {
    return { s_code: 'CA', s_region: 'North America' };
  }
  if (s_lower.includes('japan')) {
    return { s_code: 'JP', s_region: 'Asia-Pacific' };
  }
  if (s_lower.includes('korea')) {
    return { s_code: 'KR', s_region: 'Asia-Pacific' };
  }
  if (s_lower.includes('germany')) {
    return { s_code: 'DE', s_region: 'Europe' };
  }
  if (s_lower.includes('ukraine')) {
    return { s_code: 'UA', s_region: 'Europe' };
  }
  if (s_lower.includes('poland')) {
    return { s_code: 'PL', s_region: 'Europe' };
  }
  if (s_lower.includes('united kingdom') || s_lower.includes('uk')) {
    return { s_code: 'UK', s_region: 'Europe' };
  }
  return { s_code: text_country.slice(0, 2).toUpperCase() || 'EU', s_region: 'Europe' };
}

/**
 * Converts a raw backend ApiCar into the UI ChassisCar model.
 *
 * @param o_car Raw API car object.
 * @returns Adapted ChassisCar object.
 */
export function adaptApiCar(o_car: ApiCar): ChassisCar {
  const text_mfr_name = (o_car.manufacturer?.name ?? `MFR ${o_car.manufacturer_id}`).toUpperCase();
  const text_origin = (o_car.manufacturer?.country ?? 'GLOBAL').toUpperCase();
  const o_paint = mapBackendColor(o_car.color);
  const o_size = mapBackendSize(o_car.size);
  const s_fuel = mapBackendFuel(o_car.fuel);
  const o_country_info = mapCountryRegion(o_car.dealer?.country ?? text_origin);
  const s_padded = String(o_car.id).padStart(3, '0');

  return {
    id: `car-${o_car.id}`,
    backendId: o_car.id,
    manufacturerId: o_car.manufacturer_id,
    dealerBackendId: o_car.dealer_id,
    price: o_car.price,
    chassisNumber: s_padded,
    modelName: `${text_mfr_name} ${o_car.model.toUpperCase()}`,
    manufacturer: text_mfr_name,
    origin: text_origin,
    bodySize: o_size.s_body_size,
    silhouette: o_size.s_silhouette,
    paintKey: o_paint.s_paint_key,
    paintLabel: o_paint.text_paint_label,
    paintHex: o_paint.s_paint_hex,
    fuel: s_fuel,
    dealerId: o_car.dealer_id ? `dealer-${o_car.dealer_id}` : 'unassigned',
    dealerName: o_car.dealer ? o_car.dealer.name.toUpperCase() : 'CENTRAL DEPOT',
    dealerCity: o_car.dealer
      ? `${o_car.dealer.city.toUpperCase()}, ${o_country_info.s_code}`
      : 'UNASSIGNED',
    chassisId: `${o_country_info.s_code}-${o_car.year}-${s_padded}`,
    status: o_car.dealer_id ? 'IN STOCK · INSPECTED' : 'IN TRANSIT',
    liveryPrimary: '#1A5634',
    liverySecondary: '#D6632A',
    year: o_car.year,
    mileageKm: Math.max(0, (2026 - o_car.year) * 1200),
    notes: `Listed price: $${o_car.price} · Backend fuel: ${o_car.fuel.toUpperCase()} · Size: ${o_car.size.toUpperCase()}`,
  };
}

/**
 * Loads all cars, dealers, and manufacturers from the Laravel backend API.
 *
 * @returns Combined adapted fleet dataset.
 */
export async function fetchBackendFleetData(): Promise<BackendFleetData> {
  const [o_cars_res, o_dealers_res, o_mfrs_res] = await Promise.all([
    fetch('/api/cars?per_page=100'),
    fetch('/api/dealers?per_page=100'),
    fetch('/api/manufacturers?per_page=100'),
  ]);

  if (!o_cars_res.ok || !o_dealers_res.ok || !o_mfrs_res.ok) {
    throw new Error('Failed to load fleet data from backend API.');
  }

  const o_cars_json = (await o_cars_res.json()) as ApiPaginatedResponse<ApiCar>;
  const o_dealers_json = (await o_dealers_res.json()) as ApiPaginatedResponse<ApiDealer>;
  const o_mfrs_json = (await o_mfrs_res.json()) as ApiPaginatedResponse<ApiManufacturer>;

  const a_cars = o_cars_json.data.map(adaptApiCar);

  const o_dealer_id_by_key: Record<string, number> = {};
  const a_dealers: DealerLocation[] = o_dealers_json.data.map((o_d) => {
    const s_key = `dealer-${o_d.id}`;
    o_dealer_id_by_key[s_key] = o_d.id;
    const o_region_info = mapCountryRegion(o_d.country);
    return {
      id: s_key,
      name: o_d.name.toUpperCase(),
      city: `${o_d.city.toUpperCase()}, ${o_region_info.s_code}`,
      countryCode: o_region_info.s_code,
      region: o_region_info.s_region,
      capacity: Math.max(20, (o_d.employees_count ?? 15) * 2),
      baseStock: o_d.cars_count ?? 0,
      leadName: `${o_d.employees_count ?? 15} Staff`,
      auditGrade: 'A',
      established: 2015,
    };
  });

  const o_manufacturer_id_by_key: Record<string, number> = {};
  const a_manufacturers: ManufacturerInfo[] = o_mfrs_json.data.map((o_m) => {
    const s_key = o_m.name.toUpperCase();
    o_manufacturer_id_by_key[s_key] = o_m.id;
    return {
      key: s_key,
      name: o_m.name,
      origin: o_m.country,
      founded: 1937,
      liveryPrimary: '#1A5634',
      liverySecondary: '#D6632A',
      specialty: `${o_m.country} Automotive Division`,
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
  const i_mfr_id = o_manufacturer_id_by_key[o_car.manufacturer.toUpperCase()] ?? i_first_mfr_id;
  const i_dealer_id = o_dealer_id_by_key[o_car.dealerId] ?? null;
  const text_model = o_car.modelName
    .replace(new RegExp(`^${o_car.manufacturer}\\s+`, 'i'), '')
    .trim() || o_car.modelName;

  const o_res = await fetch('/api/cars', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      manufacturer_id: i_mfr_id,
      dealer_id: i_dealer_id,
      model: text_model,
      size: mapUiSizeToBackend(o_car.bodySize),
      color: mapUiPaintToBackendColor(o_car.paintKey),
      fuel: o_car.fuel.toLowerCase(),
      year: o_car.year,
      price: o_car.price ?? '45000.00',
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
 * @param i_backend_id Backend car primary key.
 * @param o_car UI car payload.
 * @param o_manufacturer_id_by_key Map of uppercase manufacturer names to backend IDs.
 * @param o_dealer_id_by_key Map of UI dealer IDs to backend IDs.
 * @returns Updated ChassisCar.
 */
export async function updateBackendCar(
  i_backend_id: number,
  o_car: Omit<ChassisCar, 'id'>,
  o_manufacturer_id_by_key: Record<string, number>,
  o_dealer_id_by_key: Record<string, number>,
): Promise<ChassisCar> {
  const i_first_mfr_id = Object.values(o_manufacturer_id_by_key)[0] ?? 1;
  const i_mfr_id = o_manufacturer_id_by_key[o_car.manufacturer.toUpperCase()] ?? i_first_mfr_id;
  const i_dealer_id = o_dealer_id_by_key[o_car.dealerId] ?? null;
  const text_model = o_car.modelName
    .replace(new RegExp(`^${o_car.manufacturer}\\s+`, 'i'), '')
    .trim() || o_car.modelName;

  const o_res = await fetch(`/api/cars/${i_backend_id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      manufacturer_id: i_mfr_id,
      dealer_id: i_dealer_id,
      model: text_model,
      size: mapUiSizeToBackend(o_car.bodySize),
      color: mapUiPaintToBackendColor(o_car.paintKey),
      fuel: o_car.fuel.toLowerCase(),
      year: o_car.year,
      price: o_car.price ?? '45000.00',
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
 * @param i_backend_id Backend car primary key.
 */
export async function deleteBackendCar(i_backend_id: number): Promise<void> {
  const o_res = await fetch(`/api/cars/${i_backend_id}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });

  if (!o_res.ok) {
    throw new Error('Failed to delete car on backend.');
  }
}

