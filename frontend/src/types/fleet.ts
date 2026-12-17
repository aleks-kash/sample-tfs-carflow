export type ManufacturerKey = string;

export type BodySize = 'COMPACT' | 'SEDAN' | 'SUV' | 'TRUCK' | 'VAN';

export type FuelType = 'PETROL' | 'DIESEL' | 'ELECTRIC' | 'HYBRID';

export type PaintKey =
  | 'Irish Green'
  | 'Guards Red'
  | 'Gulf Blue'
  | 'Grand Prix White'
  | 'Slate Gray'
  | 'Onyx Black';

export type InspectionStatus = 'IN STOCK · INSPECTED' | 'RESERVED · LOGGED' | 'IN TRANSIT';

export type SilhouetteVariant =
  | 'sedan-fastback'
  | 'suv-modern'
  | 'suv-angular'
  | 'suv-wagon'
  | 'crossover-coupe'
  | 'pickup-truck'
  | 'compact-hatch'
  | 'utility-van';

export type NavTab =
  | 'LOGBOOK'
  | 'MANUFACTURERS'
  | 'DEALERS'
  | 'ALL_CARS'
  | 'SETTINGS';

export interface PaintWorkOption {
  key: PaintKey;
  label: string;
  hex: string;
  textDark?: boolean;
  code: string;
}

export interface ChassisCar {
  id: string;
  chassisNumber: string; // e.g., "042"
  modelName: string; // e.g., "PORSCHE TAYCAN 4S"
  manufacturer: ManufacturerKey;
  origin: string; // e.g., "GERMANY" or "MUNICH, DE"
  bodySize: BodySize;
  silhouette: SilhouetteVariant;
  paintKey: PaintKey;
  paintLabel: string; // e.g., "GULF BLUE (#38)" or "British Racing Green"
  paintHex: string;
  fuel: FuelType;
  dealerId: string;
  dealerName: string; // e.g., "APEX MOTORS"
  dealerCity: string; // e.g., "BERLIN, DE"
  chassisId: string; // e.g., "DE-741-90"
  status: InspectionStatus;
  liveryPrimary: string;
  liverySecondary: string;
  year: number;
  mileageKm: number;
  notes?: string;
  backendId?: number;
  manufacturerId?: number;
  dealerBackendId?: number | null;
  price?: string;
}

export interface DealerLocation {
  id: string;
  name: string;
  city: string;
  countryCode: string;
  region: 'Europe' | 'North America' | 'Asia-Pacific';
  capacity: number;
  baseStock: number;
  leadName: string;
  auditGrade: 'A+' | 'A' | 'A-';
  established: number;
}

export interface ManufacturerInfo {
  key: ManufacturerKey;
  name: string;
  origin: string;
  founded: number;
  liveryPrimary: string;
  liverySecondary: string;
  specialty: string;
}

export interface FleetSettings {
  logisticianName: string;
  logisticianRole: string;
  distanceUnit: 'KM' | 'MI';
  defaultStatus: InspectionStatus;
  itemsPerPage: number;
  showAuditStamp: boolean;
}
