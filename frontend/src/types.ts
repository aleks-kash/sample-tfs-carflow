/**
 * Supported car body size values matching the backend enum.
 */
export type CarSize = 'small' | 'compact' | 'midsize' | 'fullsize' | 'suv' | 'truck';

/**
 * Supported car fuel type values matching the backend enum.
 */
export type CarFuel = 'petrol' | 'diesel' | 'electric' | 'hybrid' | 'lpg';

/**
 * Represents a manufacturer entity returned by the API.
 */
export interface Manufacturer {
  /** Primary identifier. */
  id: number;
  /** Unique manufacturer name. */
  name: string;
  /** Country of origin. */
  country: string;
  /** Number of associated dealers. */
  dealers_count?: number;
  /** Number of associated cars. */
  cars_count?: number;
  /** Optional list of associated dealers. */
  dealers?: Dealer[];
}

/**
 * Represents a dealer entity returned by the API.
 */
export interface Dealer {
  /** Primary identifier. */
  id: number;
  /** Dealership name. */
  name: string;
  /** Dealership city. */
  city: string;
  /** Dealership country. */
  country: string;
  /** Number of employees at the dealership. */
  employees_count: number;
  /** Computed number of cars currently assigned to the dealer. */
  cars_count?: number;
  /** Authorized manufacturers represented by this dealer. */
  manufacturers?: Manufacturer[];
}

/**
 * Represents a car entity returned by the API.
 */
export interface Car {
  /** Primary identifier. */
  id: number;
  /** Foreign key referencing the manufacturer. */
  manufacturer_id: number;
  /** Optional foreign key referencing the dealer. */
  dealer_id: number | null;
  /** Model name. */
  model: string;
  /** Body size category. */
  size: CarSize;
  /** Exterior color name. */
  color: string;
  /** Fuel type category. */
  fuel: CarFuel;
  /** Production year. */
  year: number;
  /** Decimal price string. */
  price: string;
  /** Associated manufacturer object. */
  manufacturer?: Manufacturer;
  /** Associated dealer object, if assigned. */
  dealer?: Dealer | null;
}

/**
 * Pagination metadata returned by Laravel API resource collections.
 */
export interface PaginationMeta {
  /** Current page number (1-based). */
  current_page: number;
  /** Last available page number. */
  last_page: number;
  /** Items per page. */
  per_page: number;
  /** Total matching records. */
  total: number;
}

/**
 * Generic paginated API response wrapper.
 */
export interface PaginatedResponse<T> {
  /** Page items. */
  data: T[];
  /** Pagination metadata. */
  meta: PaginationMeta;
}

/**
 * Single resource API response wrapper.
 */
export interface SingleResponse<T> {
  /** Resource payload. */
  data: T;
}

/**
 * Lightweight dealer summary returned by the filter metadata endpoint.
 */
export interface MetaDealerOption {
  /** Dealer identifier. */
  id: number;
  /** Dealer name. */
  name: string;
  /** Dealer city. */
  city: string;
  /** Dealer country. */
  country: string;
  /** IDs of manufacturers authorized for this dealer. */
  manufacturer_ids: number[];
}

/**
 * Filter metadata returned by GET /api/meta/filters.
 */
export interface FilterMeta {
  /** Available car size enum values. */
  sizes: CarSize[];
  /** Available car fuel enum values. */
  fuels: CarFuel[];
  /** Distinct car colors. */
  colors: string[];
  /** Distinct dealer countries. */
  countries: string[];
  /** Distinct dealer cities. */
  cities: string[];
  /** All manufacturers for select controls. */
  manufacturers: Manufacturer[];
  /** All dealers with their authorized manufacturer IDs. */
  dealers: MetaDealerOption[];
}

