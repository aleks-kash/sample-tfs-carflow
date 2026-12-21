import React, { useEffect, useState } from 'react';
import { Save, X } from 'lucide-react';
import { PAINT_OPTIONS } from '../data/carsData';
import type {
  BodySize,
  ChassisCar,
  DealerLocation,
  FuelType,
  InspectionStatus,
  ManufacturerInfo,
  ManufacturerKey,
  PaintKey,
  SilhouetteVariant,
} from '../types/cars';
import { CarInspectBody } from './car-modal/CarInspectBody';
import { PaintSwatchSelect } from './car-modal/PaintSwatchSelect';
import { MarqueBadge, VehicleSilhouette } from './HeritageIcons';

interface CarModalProps {
  isOpen: boolean;
  mode: 'add' | 'edit' | 'inspect';
  car: ChassisCar | null;
  dealers: DealerLocation[];
  manufacturers?: ManufacturerInfo[];
  defaultStatus: InspectionStatus;
  distanceUnit: 'KM' | 'MI';
  onClose: () => void;
  onSave: (o_car: ChassisCar) => void;
  onSwitchToEdit: () => void;
}

const BODY_SIZES: BodySize[] = ['COMPACT', 'SEDAN', 'SUV', 'TRUCK', 'VAN'];
const FUEL_TYPES: FuelType[] = ['ELECTRIC', 'HYBRID', 'PETROL', 'DIESEL'];
const STATUS_OPTIONS: InspectionStatus[] = [
  'IN STOCK · INSPECTED',
  'RESERVED · LOGGED',
  'IN TRANSIT',
];

function silhouetteForBodySize(
  s_size: BodySize,
  s_manufacturer: ManufacturerKey,
): SilhouetteVariant {
  if (s_size === 'COMPACT') return 'compact-hatch';
  if (s_size === 'SEDAN') return 'sedan-fastback';
  if (s_size === 'TRUCK') return 'pickup-truck';
  if (s_size === 'VAN') return 'utility-van';
  if (s_manufacturer === 'TOYOTA') return 'suv-angular';
  if (s_manufacturer === 'VOLVO') return 'suv-wagon';
  if (s_manufacturer === 'TESLA') return 'crossover-coupe';
  return 'suv-modern';
}

export function CarModal({
  isOpen: is_open,
  mode: s_mode,
  car: o_car,
  dealers: a_dealers,
  manufacturers: a_manufacturers = [],
  defaultStatus: s_default_status,
  distanceUnit: s_distance_unit,
  onClose,
  onSave,
  onSwitchToEdit,
}: CarModalProps) {
  const is_edit_or_inspect = Boolean(o_car && (s_mode === 'edit' || s_mode === 'inspect'));
  const [s_chassis_number, setChassisNumber] = useState(
    () =>
      is_edit_or_inspect && o_car
        ? o_car.chassisNumber
        : String(Math.floor(650 + Math.random() * 340)),
  );
  const [text_model_name, setModelName] = useState(
    is_edit_or_inspect && o_car ? o_car.modelName : 'PORSCHE 911 TARGA 4S',
  );
  const [s_manufacturer, setManufacturer] = useState<ManufacturerKey>(
    is_edit_or_inspect && o_car ? o_car.manufacturer : 'PORSCHE',
  );
  const [s_body_size, setBodySize] = useState<BodySize>(
    is_edit_or_inspect && o_car ? o_car.bodySize : 'SEDAN',
  );
  const [s_paint_key, setPaintKey] = useState<PaintKey>(
    is_edit_or_inspect && o_car ? o_car.paintKey : 'Irish Green',
  );
  const [text_paint_label, setPaintLabel] = useState(
    is_edit_or_inspect && o_car ? o_car.paintLabel : 'Irish Green (#14)',
  );
  const [s_fuel, setFuel] = useState<FuelType>(
    is_edit_or_inspect && o_car ? o_car.fuel : 'PETROL',
  );
  const [s_dealer_id, setDealerId] = useState(
    is_edit_or_inspect && o_car ? o_car.dealerId : (a_dealers[0]?.id ?? 'apex-berlin'),
  );
  const [s_chassis_id, setChassisId] = useState(
    () =>
      is_edit_or_inspect && o_car
        ? o_car.chassisId
        : `DE-${Math.floor(100 + Math.random() * 899)}-${Math.floor(10 + Math.random() * 89)}`,
  );
  const [s_status, setStatus] = useState<InspectionStatus>(
    is_edit_or_inspect && o_car ? o_car.status : s_default_status,
  );
  const [i_year, setYear] = useState(is_edit_or_inspect && o_car ? o_car.year : 2025);
  const [i_mileage_km, setMileageKm] = useState(is_edit_or_inspect && o_car ? o_car.mileageKm : 450);
  const [text_notes, setNotes] = useState(
    is_edit_or_inspect && o_car
      ? (o_car.notes ?? '')
      : 'Factory heritage delivery inspection completed.',
  );
  const [text_error, setError] = useState('');

  useEffect(() => {
    if (!is_open) return;
    const handleKey = (o_e: KeyboardEvent) => {
      if (o_e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [is_open, onClose]);

  if (!is_open) return null;

  const o_selected_paint =
    PAINT_OPTIONS.find((o_p) => o_p.key === s_paint_key) ?? PAINT_OPTIONS[0];
  const o_selected_marque =
    a_manufacturers.find((o_m) => o_m.key === s_manufacturer) ?? a_manufacturers[0];
  const o_selected_dealer =
    a_dealers.find((o_d) => o_d.id === s_dealer_id) ?? a_dealers[0];
  const s_preview_silhouette = silhouetteForBodySize(s_body_size, s_manufacturer);
  const is_read_only = s_mode === 'inspect';

  const handlePaintSelect = (s_key: PaintKey) => {
    const o_opt = PAINT_OPTIONS.find((o_p) => o_p.key === s_key);
    setPaintKey(s_key);
    if (o_opt) {
      setPaintLabel(`${o_opt.label} (${o_opt.code})`);
    }
  };

  const handleSubmit = (o_e: React.FormEvent) => {
    o_e.preventDefault();
    const text_trimmed_model = text_model_name.trim().toUpperCase();
    const s_trimmed_chassis_num = s_chassis_number.trim();
    const s_trimmed_chassis_id = s_chassis_id.trim().toUpperCase();

    if (!text_trimmed_model || !s_trimmed_chassis_num || !s_trimmed_chassis_id) {
      setError('Please enter Chassis Number, Model Name, and Chassis ID.');
      return;
    }

    const o_payload: ChassisCar = {
      id: o_car && s_mode === 'edit' ? o_car.id : `car-${Date.now()}`,
      chassisNumber: s_trimmed_chassis_num,
      modelName: text_trimmed_model,
      manufacturer: s_manufacturer,
      origin:
        o_selected_marque.origin.split(',')[1]?.trim().toUpperCase() ||
        o_selected_marque.origin.toUpperCase(),
      bodySize: s_body_size,
      silhouette: s_preview_silhouette,
      paintKey: s_paint_key,
      paintLabel: text_paint_label.trim() || o_selected_paint.label,
      paintHex: o_selected_paint.hex,
      fuel: s_fuel,
      dealerId: o_selected_dealer.id,
      dealerName: o_selected_dealer.name,
      dealerCity: o_selected_dealer.city,
      chassisId: s_trimmed_chassis_id,
      status: s_status,
      liveryPrimary: o_selected_marque.liveryPrimary,
      liverySecondary: o_selected_marque.liverySecondary,
      year: Number(i_year) || 2025,
      mileageKm: Math.max(0, Number(i_mileage_km) || 0),
      notes: text_notes.trim(),
    };

    onSave(o_payload);
  };

  const text_formatted_distance =
    s_distance_unit === 'MI'
      ? `${Math.round(i_mileage_km * 0.621371).toLocaleString()} MI`
      : `${i_mileage_km.toLocaleString()} KM`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181B1E]/65 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chassis-modal-title"
      onClick={(o_e) => {
        if (o_e.target === o_e.currentTarget) onClose();
      }}
    >
      <div className="heritage-card relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[6px] p-5 sm:p-6">
        <span className="brass-rivet absolute top-2.5 left-2.5" aria-hidden="true" />
        <span className="brass-rivet absolute top-2.5 right-2.5" aria-hidden="true" />
        <span className="brass-rivet absolute bottom-2.5 left-2.5" aria-hidden="true" />
        <span className="brass-rivet absolute bottom-2.5 right-2.5" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D4C7A8] pb-3">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#6A5E4B] uppercase">
              {s_mode === 'add'
                ? 'NEW CHASSIS ENTRY · LOGBOOK REGISTRATION'
                : s_mode === 'edit'
                  ? 'MODIFY CHASSIS SPECIFICATION'
                  : 'INSPECTION DOSSIER · VERIFIED ENTRY'}
            </p>
            <h2
              id="chassis-modal-title"
              className="text-[24px] font-extrabold text-[#1C2126] tracking-wide uppercase leading-tight mt-0.5"
            >
              {s_mode === 'add'
                ? 'Register Vehicle Chassis'
                : `CHASSIS #${s_chassis_number}: ${text_model_name}`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-[4px] bg-[#EFE6D2] hover:bg-[#E3D7BC] border border-[#C6B796] text-[#352E24] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Heritage Preview Banner */}
        <div className="mt-4 p-4 bg-[#F3ECDA] border border-[#CFC1A0] rounded-[5px] flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-56 shrink-0">
            <VehicleSilhouette
              variant={s_preview_silhouette}
              paintHex={o_selected_paint.hex}
              isWhitePaint={s_paint_key === 'Grand Prix White'}
            />
          </div>
          <div className="flex-1 w-full space-y-1.5 text-[13.5px]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MarqueBadge manufacturer={s_manufacturer} className="w-5 h-5" />
                <span className="font-extrabold text-[#1D2329] uppercase tracking-wide">
                  {o_selected_marque.name} · {i_year}
                </span>
              </div>
            </div>
            <p className="text-[#4B4336] font-semibold">
              {s_body_size} · {s_fuel} · {text_paint_label}
            </p>
            <p className="text-[12.5px] font-bold text-[#5E5444] uppercase">
              {o_selected_dealer?.name} ({o_selected_dealer?.city}) · ODOMETER:{' '}
              <span className="tabular-nums text-[#1E2328]">{text_formatted_distance}</span>
            </p>
          </div>
        </div>

        {is_read_only ? (
          <CarInspectBody
            s_chassis_id={s_chassis_id}
            s_status={s_status}
            i_year={i_year}
            text_notes={text_notes}
            onClose={onClose}
            onSwitchToEdit={onSwitchToEdit}
          />
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {text_error && (
              <div className="px-3 py-2 bg-[#FBE5E2] border border-[#C94B3E] rounded-[4px] text-[13px] font-bold text-[#942118]">
                {text_error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  CHASSIS #
                </label>
                <input
                  type="text"
                  value={s_chassis_number}
                  onChange={(o_e) => setChassisNumber(o_e.target.value)}
                  placeholder="042"
                  className="w-full h-9 px-3 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  MODEL DESIGNATION
                </label>
                <input
                  type="text"
                  value={text_model_name}
                  onChange={(o_e) => setModelName(o_e.target.value)}
                  placeholder="PORSCHE TAYCAN 4S"
                  className="w-full h-9 px-3 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] uppercase focus:outline-none focus:border-[#1B5836]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  MANUFACTURER
                </label>
                <select
                  value={s_manufacturer}
                  onChange={(o_e) => setManufacturer(o_e.target.value as ManufacturerKey)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {a_manufacturers.map((o_m) => (
                    <option key={o_m.key} value={o_m.key}>
                      {o_m.key} ({o_m.origin})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  BODY SIZE
                </label>
                <select
                  value={s_body_size}
                  onChange={(o_e) => setBodySize(o_e.target.value as BodySize)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {BODY_SIZES.map((s_size) => (
                    <option key={s_size} value={s_size}>
                      {s_size}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  FUEL PROPULSION
                </label>
                <select
                  value={s_fuel}
                  onChange={(o_e) => setFuel(o_e.target.value as FuelType)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {FUEL_TYPES.map((s_fuel_opt) => (
                    <option key={s_fuel_opt} value={s_fuel_opt}>
                      {s_fuel_opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <PaintSwatchSelect s_paint_key={s_paint_key} onSelect={handlePaintSelect} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  PADDOCK DEALER
                </label>
                <select
                  value={s_dealer_id}
                  onChange={(o_e) => setDealerId(o_e.target.value)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[13.5px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {a_dealers.map((o_d) => (
                    <option key={o_d.id} value={o_d.id}>
                      {o_d.name} · {o_d.city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  CHASSIS ID CODE
                </label>
                <input
                  type="text"
                  value={s_chassis_id}
                  onChange={(o_e) => setChassisId(o_e.target.value)}
                  placeholder="DE-741-90"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                  className="w-full h-9 px-3 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[13px] font-semibold text-[#1C2126] uppercase focus:outline-none focus:border-[#1B5836]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  INSPECTION STAMP
                </label>
                <select
                  value={s_status}
                  onChange={(o_e) => setStatus(o_e.target.value as InspectionStatus)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[13px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {STATUS_OPTIONS.map((s_st) => (
                    <option key={s_st} value={s_st}>
                      {s_st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  MODEL YEAR
                </label>
                <input
                  type="number"
                  min={1950}
                  max={2030}
                  value={i_year}
                  onChange={(o_e) => setYear(Number(o_e.target.value))}
                  className="w-full h-9 px-3 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] tabular-nums focus:outline-none focus:border-[#1B5836]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  ODOMETER (KM)
                </label>
                <input
                  type="number"
                  min={0}
                  value={i_mileage_km}
                  onChange={(o_e) => setMileageKm(Number(o_e.target.value))}
                  className="w-full h-9 px-3 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] tabular-nums focus:outline-none focus:border-[#1B5836]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  PAINT DISPLAY LABEL
                </label>
                <input
                  type="text"
                  value={text_paint_label}
                  onChange={(o_e) => setPaintLabel(o_e.target.value)}
                  className="w-full h-9 px-3 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[13.5px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                PADDOCK INSPECTION NOTES
              </label>
              <textarea
                rows={2}
                value={text_notes}
                onChange={(o_e) => setNotes(o_e.target.value)}
                placeholder="Mechanical status, tire wear, battery SOH, or delivery remarks..."
                className="w-full px-3 py-2 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#D8CCB0]">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-[4px] border border-[#C4B593] bg-[#EFE6D2] hover:bg-[#E4D8BD] text-[13px] font-bold tracking-wider text-[#352E24] uppercase cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="btn-terracotta h-9 px-5 rounded-[4px] text-[#FBF7EC] text-[13.5px] font-extrabold tracking-wider uppercase inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{s_mode === 'add' ? 'LOG CHASSIS' : 'SAVE CHANGES'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
