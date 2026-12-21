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
  onSave: (car: ChassisCar) => void;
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
  isOpen,
  mode,
  car,
  dealers,
  manufacturers = [],
  defaultStatus,
  distanceUnit,
  onClose,
  onSave,
  onSwitchToEdit,
}: CarModalProps) {
  const is_edit_or_inspect = Boolean(car && (mode === 'edit' || mode === 'inspect'));
  const [chassisNumber, setChassisNumber] = useState(
    () => (is_edit_or_inspect && car ? car.chassisNumber : String(Math.floor(650 + Math.random() * 340))),
  );
  const [modelName, setModelName] = useState(
    is_edit_or_inspect && car ? car.modelName : 'PORSCHE 911 TARGA 4S',
  );
  const [manufacturer, setManufacturer] = useState<ManufacturerKey>(
    is_edit_or_inspect && car ? car.manufacturer : 'PORSCHE',
  );
  const [bodySize, setBodySize] = useState<BodySize>(
    is_edit_or_inspect && car ? car.bodySize : 'SEDAN',
  );
  const [paintKey, setPaintKey] = useState<PaintKey>(
    is_edit_or_inspect && car ? car.paintKey : 'Irish Green',
  );
  const [paintLabel, setPaintLabel] = useState(
    is_edit_or_inspect && car ? car.paintLabel : 'Irish Green (#14)',
  );
  const [fuel, setFuel] = useState<FuelType>(
    is_edit_or_inspect && car ? car.fuel : 'PETROL',
  );
  const [dealerId, setDealerId] = useState(
    is_edit_or_inspect && car ? car.dealerId : (dealers[0]?.id ?? 'apex-berlin'),
  );
  const [chassisId, setChassisId] = useState(
    () =>
      is_edit_or_inspect && car
        ? car.chassisId
        : `DE-${Math.floor(100 + Math.random() * 899)}-${Math.floor(10 + Math.random() * 89)}`,
  );
  const [status, setStatus] = useState<InspectionStatus>(
    is_edit_or_inspect && car ? car.status : defaultStatus,
  );
  const [year, setYear] = useState(is_edit_or_inspect && car ? car.year : 2025);
  const [mileageKm, setMileageKm] = useState(is_edit_or_inspect && car ? car.mileageKm : 450);
  const [notes, setNotes] = useState(
    is_edit_or_inspect && car ? (car.notes ?? '') : 'Factory heritage delivery inspection completed.',
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (o_e: KeyboardEvent) => {
      if (o_e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedPaint =
    PAINT_OPTIONS.find((p) => p.key === paintKey) ?? PAINT_OPTIONS[0];
  const selectedMarque =
    manufacturers.find((m) => m.key === manufacturer) ?? manufacturers[0];
  const selectedDealer =
    dealers.find((d) => d.id === dealerId) ?? dealers[0];
  const previewSilhouette = silhouetteForBodySize(bodySize, manufacturer);
  const isReadOnly = mode === 'inspect';

  const handlePaintSelect = (s_key: PaintKey) => {
    const o_opt = PAINT_OPTIONS.find((p) => p.key === s_key);
    setPaintKey(s_key);
    if (o_opt) {
      setPaintLabel(`${o_opt.label} (${o_opt.code})`);
    }
  };

  const handleSubmit = (o_e: React.FormEvent) => {
    o_e.preventDefault();
    const trimmedModel = modelName.trim().toUpperCase();
    const trimmedChassisNum = chassisNumber.trim();
    const trimmedChassisId = chassisId.trim().toUpperCase();

    if (!trimmedModel || !trimmedChassisNum || !trimmedChassisId) {
      setError('Please enter Chassis Number, Model Name, and Chassis ID.');
      return;
    }

    const payload: ChassisCar = {
      id: car && mode === 'edit' ? car.id : `car-${Date.now()}`,
      chassisNumber: trimmedChassisNum,
      modelName: trimmedModel,
      manufacturer,
      origin:
        selectedMarque.origin.split(',')[1]?.trim().toUpperCase() ||
        selectedMarque.origin.toUpperCase(),
      bodySize,
      silhouette: previewSilhouette,
      paintKey,
      paintLabel: paintLabel.trim() || selectedPaint.label,
      paintHex: selectedPaint.hex,
      fuel,
      dealerId: selectedDealer.id,
      dealerName: selectedDealer.name,
      dealerCity: selectedDealer.city,
      chassisId: trimmedChassisId,
      status,
      liveryPrimary: selectedMarque.liveryPrimary,
      liverySecondary: selectedMarque.liverySecondary,
      year: Number(year) || 2025,
      mileageKm: Math.max(0, Number(mileageKm) || 0),
      notes: notes.trim(),
    };

    onSave(payload);
  };

  const formattedDistance =
    distanceUnit === 'MI'
      ? `${Math.round(mileageKm * 0.621371).toLocaleString()} MI`
      : `${mileageKm.toLocaleString()} KM`;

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
              {mode === 'add'
                ? 'NEW CHASSIS ENTRY · LOGBOOK REGISTRATION'
                : mode === 'edit'
                  ? 'MODIFY CHASSIS SPECIFICATION'
                  : 'INSPECTION DOSSIER · VERIFIED ENTRY'}
            </p>
            <h2
              id="chassis-modal-title"
              className="text-[24px] font-extrabold text-[#1C2126] tracking-wide uppercase leading-tight mt-0.5"
            >
              {mode === 'add'
                ? 'Register Vehicle Chassis'
                : `CHASSIS #${chassisNumber}: ${modelName}`}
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
              variant={previewSilhouette}
              paintHex={selectedPaint.hex}
              isWhitePaint={paintKey === 'Grand Prix White'}
            />
          </div>
          <div className="flex-1 w-full space-y-1.5 text-[13.5px]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MarqueBadge manufacturer={manufacturer} className="w-5 h-5" />
                <span className="font-extrabold text-[#1D2329] uppercase tracking-wide">
                  {selectedMarque.name} · {year}
                </span>
              </div>
            </div>
            <p className="text-[#4B4336] font-semibold">
              {bodySize} · {fuel} · {paintLabel}
            </p>
            <p className="text-[12.5px] font-bold text-[#5E5444] uppercase">
              {selectedDealer?.name} ({selectedDealer?.city}) · ODOMETER:{' '}
              <span className="tabular-nums text-[#1E2328]">{formattedDistance}</span>
            </p>
          </div>
        </div>

        {isReadOnly ? (
          <CarInspectBody
            s_chassis_id={chassisId}
            s_status={status}
            i_year={year}
            text_notes={notes}
            onClose={onClose}
            onSwitchToEdit={onSwitchToEdit}
          />
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error && (
              <div className="px-3 py-2 bg-[#FBE5E2] border border-[#C94B3E] rounded-[4px] text-[13px] font-bold text-[#942118]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  CHASSIS #
                </label>
                <input
                  type="text"
                  value={chassisNumber}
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
                  value={modelName}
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
                  value={manufacturer}
                  onChange={(o_e) => setManufacturer(o_e.target.value as ManufacturerKey)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {manufacturers.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.key} ({m.origin})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  BODY SIZE
                </label>
                <select
                  value={bodySize}
                  onChange={(o_e) => setBodySize(o_e.target.value as BodySize)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {BODY_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  FUEL PROPULSION
                </label>
                <select
                  value={fuel}
                  onChange={(o_e) => setFuel(o_e.target.value as FuelType)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {FUEL_TYPES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <PaintSwatchSelect s_paint_key={paintKey} onSelect={handlePaintSelect} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  PADDOCK DEALER
                </label>
                <select
                  value={dealerId}
                  onChange={(o_e) => setDealerId(o_e.target.value)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[13.5px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {dealers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} · {d.city}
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
                  value={chassisId}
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
                  value={status}
                  onChange={(o_e) => setStatus(o_e.target.value as InspectionStatus)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[13px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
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
                  value={year}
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
                  value={mileageKm}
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
                  value={paintLabel}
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
                value={notes}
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
                <span>{mode === 'add' ? 'LOG CHASSIS' : 'SAVE CHANGES'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
