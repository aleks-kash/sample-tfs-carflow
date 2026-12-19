import type { FleetSettings, PaintWorkOption } from '../types/fleet';

/**
 * Available heritage paint work swatches for filtering and vehicle configuration.
 */
export const PAINT_OPTIONS: PaintWorkOption[] = [
  { key: 'Irish Green', label: 'Irish Green', hex: '#1E5B37', code: '#14' },
  { key: 'Guards Red', label: 'Guards Red', hex: '#C42E24', code: '#27' },
  { key: 'Gulf Blue', label: 'Gulf Blue', hex: '#59829C', code: '#38' },
  {
    key: 'Grand Prix White',
    label: 'Grand Prix White',
    hex: '#ECE6D6',
    textDark: true,
    code: '#02',
  },
  { key: 'Slate Gray', label: 'Slate Gray', hex: '#6F777E', code: '#51' },
  { key: 'Onyx Black', label: 'Onyx Black', hex: '#1F2327', code: '#09' },
];

/**
 * Default local UI preferences.
 */
export const DEFAULT_SETTINGS: FleetSettings = {
  logisticianName: 'H. VON BERG',
  logisticianRole: 'CHIEF LOGISTICIAN',
  distanceUnit: 'KM',
  defaultStatus: 'IN STOCK · INSPECTED',
  itemsPerPage: 6,
  showAuditStamp: true,
};
