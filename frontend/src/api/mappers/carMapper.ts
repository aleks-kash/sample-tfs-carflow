import type {
  BodySize,
  ChassisCar,
  DealerLocation,
  FuelType,
  ManufacturerInfo,
  PaintKey,
  SilhouetteVariant,
} from '../../types/fleet';

/**
 * Raw country object returned by the Laravel API.
 */
export interface ApiCountry {
  k_country: number;
  text_name: string;
  s_code: string;
}

/**
 * Raw city object returned by the Laravel API.
 */
export interface ApiCity {
  k_city: number;
  k_country: number;
  text_name: string;
  o_country?: ApiCountry;
}

/**
 * Raw manufacturer object returned by the Laravel API.
 */
export interface ApiManufacturer {
  k_manufacturer: number;
  k_country: number;
  text_name: string;
  o_country?: ApiCountry;
}

/**
 * Raw car model object returned by the Laravel API.
 */
export interface ApiCarModel {
  k_car_model: number;
  k_manufacturer: number;
  text_name: string;
  o_manufacturer?: ApiManufacturer;
}

/**
 * Raw dealer object returned by the Laravel API.
 */
export interface ApiDealer {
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
export interface ApiCar {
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
export interface ApiPaginatedResponse<T> {
  data: T[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

/**
 * Metadata envelope returned by `/api/v1/meta/filters`.
 */
export interface ApiFilterMetaResponse {
  a_sizes?: Array<{ id_size: number; sid_size: string }>;
  a_colors?: Array<{ id_color: number; sid_color: string }>;
  a_fuels?: Array<{ id_fuel: number; sid_fuel: string }>;
}

/**
 * Lookup tables mapping uppercase backend enum SIDs to numeric enum IDs.
 */
export interface EnumIdMaps {
  o_size_id_by_sid: Record<string, number>;
  o_color_id_by_sid: Record<string, number>;
  o_fuel_id_by_sid: Record<string, number>;
}

/**
 * Payload sent to POST `/api/v1/cars` and PUT `/api/v1/cars/{k_car}`.
 */
export interface BackendCarWritePayload {
  k_car_model: number;
  k_dealer: number | null;
  id_size: number;
  id_color: number;
  id_fuel: number;
  i_year: number;
  m_price: string;
}

/**
 * Creates default enum ID maps matching backend PHP enum defaults.
 *
 * @returns Initialized EnumIdMaps object.
 */
export function createDefaultEnumIdMaps(): EnumIdMaps {
  return {
    o_size_id_by_sid: {
      SMALL: 1,
      COMPACT: 2,
      MIDSIZE: 3,
      FULLSIZE: 4,
      SUV: 5,
      TRUCK: 6,
    },
    o_color_id_by_sid: {
      BLACK: 1,
      BLUE: 2,
      GRAY: 3,
      GREEN: 4,
      RED: 5,
      SILVER: 6,
      WHITE: 7,
    },
    o_fuel_id_by_sid: {
      PETROL: 1,
      DIESEL: 2,
      ELECTRIC: 3,
      HYBRID: 4,
      LPG: 5,
    },
  };
}

/**
 * Produces updated enum ID maps from `/api/v1/meta/filters` response without mutating defaults.
 *
 * @param o_meta Backend filter metadata response.
 * @returns Fresh EnumIdMaps merged with backend values.
 */
export function buildEnumIdMapsFromMeta(o_meta: ApiFilterMetaResponse): EnumIdMaps {
  const o_maps = createDefaultEnumIdMaps();
  for (const o_item of o_meta.a_sizes ?? []) {
    o_maps.o_size_id_by_sid[o_item.sid_size.toUpperCase()] = o_item.id_size;
  }
  for (const o_item of o_meta.a_colors ?? []) {
    o_maps.o_color_id_by_sid[o_item.sid_color.toUpperCase()] = o_item.id_color;
  }
  for (const o_item of o_meta.a_fuels ?? []) {
    o_maps.o_fuel_id_by_sid[o_item.sid_fuel.toUpperCase()] = o_item.id_fuel;
  }
  return o_maps;
}

/**
 * Maps a backend color SID to the closest heritage PaintKey, hex, and label.
 *
 * @param text_color Raw color string from backend.
 * @returns Paint mapping object.
 */
export function mapBackendColor(text_color: string): {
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
 * Maps a heritage PaintKey back to a backend CarColor numeric ID.
 *
 * @param s_paint_key UI paint key.
 * @param o_maps Active enum ID maps.
 * @returns Backend CarColor numeric ID.
 */
export function mapUiPaintToBackendColorId(s_paint_key: PaintKey, o_maps: EnumIdMaps): number {
  const o_colors = o_maps.o_color_id_by_sid;
  switch (s_paint_key) {
    case 'Onyx Black':
      return o_colors.BLACK ?? 1;
    case 'Gulf Blue':
      return o_colors.BLUE ?? 2;
    case 'Slate Gray':
      return o_colors.GRAY ?? 3;
    case 'Irish Green':
      return o_colors.GREEN ?? 4;
    case 'Guards Red':
      return o_colors.RED ?? 5;
    case 'Grand Prix White':
      return o_colors.WHITE ?? 7;
    default:
      return o_colors.SILVER ?? 6;
  }
}

/**
 * Maps a backend car size SID to the UI BodySize and SilhouetteVariant.
 *
 * @param s_size Backend size string.
 * @returns Mapped UI body size and silhouette variant.
 */
export function mapBackendSize(s_size: string): {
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
 * Maps a UI BodySize to a backend CarSize numeric ID.
 *
 * @param s_body_size UI body size.
 * @param o_maps Active enum ID maps.
 * @returns Backend CarSize numeric ID.
 */
export function mapUiSizeToBackendId(s_body_size: BodySize, o_maps: EnumIdMaps): number {
  const o_sizes = o_maps.o_size_id_by_sid;
  switch (s_body_size) {
    case 'SUV':
      return o_sizes.SUV ?? 5;
    case 'TRUCK':
      return o_sizes.TRUCK ?? 6;
    case 'SEDAN':
      return o_sizes.MIDSIZE ?? 3;
    case 'VAN':
      return o_sizes.FULLSIZE ?? 4;
    case 'COMPACT':
    default:
      return o_sizes.COMPACT ?? 2;
  }
}

/**
 * Maps a UI FuelType to a backend CarFuel numeric ID.
 *
 * @param s_fuel UI fuel type.
 * @param o_maps Active enum ID maps.
 * @returns Backend CarFuel numeric ID.
 */
export function mapUiFuelToBackendId(s_fuel: FuelType, o_maps: EnumIdMaps): number {
  const o_fuels = o_maps.o_fuel_id_by_sid;
  switch (s_fuel) {
    case 'DIESEL':
      return o_fuels.DIESEL ?? 2;
    case 'ELECTRIC':
      return o_fuels.ELECTRIC ?? 3;
    case 'HYBRID':
      return o_fuels.HYBRID ?? 4;
    case 'PETROL':
    default:
      return o_fuels.PETROL ?? 1;
  }
}

/**
 * Maps a backend fuel SID to a UI FuelType.
 *
 * @param s_fuel Backend fuel string.
 * @returns UI FuelType value.
 */
export function mapBackendFuel(s_fuel: string): FuelType {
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
export function mapCodeToRegion(s_code: string): DealerLocation['region'] {
  const s_upper = s_code.toUpperCase();
  if (s_upper === 'US' || s_upper === 'CA') return 'North America';
  if (s_upper === 'JP' || s_upper === 'KR') return 'Asia-Pacific';
  return 'Europe';
}

/**
 * Safely strips a leading manufacturer name prefix from a combined model name string.
 *
 * @param text_model_name Combined or raw model name.
 * @param text_manufacturer Manufacturer name to strip if present at start.
 * @returns Clean model name without duplicate manufacturer prefix.
 */
export function stripManufacturerPrefix(
  text_model_name: string,
  text_manufacturer: string,
): string {
  const text_trimmed_model = text_model_name.trim();
  const text_trimmed_mfr = text_manufacturer.trim();
  if (text_trimmed_mfr === '') {
    return text_trimmed_model;
  }

  const s_prefix = `${text_trimmed_mfr.toLowerCase()} `;
  if (text_trimmed_model.toLowerCase().startsWith(s_prefix)) {
    const text_rest = text_trimmed_model.slice(s_prefix.length).trim();
    if (text_rest !== '') {
      return text_rest;
    }
  }
  return text_trimmed_model;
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
  const i_current_year = new Date().getFullYear();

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
    mileageKm: Math.max(0, (i_current_year - o_car.i_year) * 1200),
    notes: `Listed price: $${o_car.m_price} · Fuel: ${o_car.sid_fuel} · Size: ${o_car.sid_size}`,
  };
}

/**
 * Converts a raw backend ApiDealer into the UI DealerLocation model.
 *
 * @param o_dealer Raw API dealer object.
 * @returns Adapted DealerLocation object.
 */
export function adaptApiDealer(o_dealer: ApiDealer): DealerLocation {
  const s_code = o_dealer.o_city?.o_country?.s_code ?? 'EU';
  const text_city_name = o_dealer.o_city?.text_name ?? 'UNKNOWN';
  const i_employees = o_dealer.i_employees ?? 15;

  return {
    id: `dealer-${o_dealer.k_dealer}`,
    name: o_dealer.text_name.toUpperCase(),
    city: `${text_city_name.toUpperCase()}, ${s_code}`,
    countryCode: s_code,
    region: mapCodeToRegion(s_code),
    capacity: Math.max(20, i_employees * 2),
    baseStock: o_dealer.i_cars_count ?? 0,
    leadName: `${i_employees} Staff`,
    auditGrade: 'A',
    established: 2015,
  };
}

/**
 * Converts a raw backend ApiManufacturer into the UI ManufacturerInfo model.
 *
 * @param o_mfr Raw API manufacturer object.
 * @returns Adapted ManufacturerInfo object.
 */
export function adaptApiManufacturer(o_mfr: ApiManufacturer): ManufacturerInfo {
  const text_origin = o_mfr.o_country?.text_name ?? 'Global';
  return {
    key: o_mfr.text_name.toUpperCase(),
    name: o_mfr.text_name,
    origin: text_origin,
    founded: 1937,
    liveryPrimary: '#1A5634',
    liverySecondary: '#D6632A',
    specialty: `${text_origin} Automotive Division`,
  };
}

/**
 * Builds the Laravel API request payload for creating or updating a car.
 *
 * @param o_car UI car form data.
 * @param k_car_model Resolved backend car model primary key.
 * @param k_dealer Resolved backend dealer primary key or null.
 * @param o_maps Active enum ID maps.
 * @returns Serialized backend write payload.
 */
export function buildBackendCarPayload(
  o_car: Omit<ChassisCar, 'id'>,
  k_car_model: number,
  k_dealer: number | null,
  o_maps: EnumIdMaps,
): BackendCarWritePayload {
  return {
    k_car_model,
    k_dealer,
    id_size: mapUiSizeToBackendId(o_car.bodySize, o_maps),
    id_color: mapUiPaintToBackendColorId(o_car.paintKey, o_maps),
    id_fuel: mapUiFuelToBackendId(o_car.fuel, o_maps),
    i_year: o_car.year,
    m_price: o_car.price ?? '45000.00',
  };
}

