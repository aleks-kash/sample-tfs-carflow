import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Save, X } from 'lucide-react';
import {
  BodySize,
  ChassisCar,
  DealerLocation,
  FuelType,
  InspectionStatus,
  ManufacturerKey,
  PaintKey,
  SilhouetteVariant,
} from '../types/fleet';
import { MANUFACTURERS, PAINT_OPTIONS } from '../data/fleetData';
import { MarqueBadge, VehicleSilhouette } from './HeritageIcons';

interface CarModalProps {
  isOpen: boolean;
  mode: 'add' | 'edit' | 'inspect';
  car: ChassisCar | null;
  dealers: DealerLocation[];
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
  size: BodySize,
  manufacturer: ManufacturerKey
): SilhouetteVariant {
  if (size === 'COMPACT') return 'compact-hatch';
  if (size === 'SEDAN') return 'sedan-fastback';
  if (size === 'TRUCK') return 'pickup-truck';
  if (size === 'VAN') return 'utility-van';
  // SUV variants tailored by marque
  if (manufacturer === 'TOYOTA') return 'suv-angular';
  if (manufacturer === 'VOLVO') return 'suv-wagon';
  if (manufacturer === 'TESLA') return 'crossover-coupe';
  return 'suv-modern';
}

export function CarModal({
  isOpen,
  mode,
  car,
  dealers,
  defaultStatus,
  distanceUnit,
  onClose,
  onSave,
  onSwitchToEdit,
}: CarModalProps) {
  const [chassisNumber, setChassisNumber] = useState('704');
  const [modelName, setModelName] = useState('');
  const [manufacturer, setManufacturer] = useState<ManufacturerKey>('PORSCHE');
  const [bodySize, setBodySize] = useState<BodySize>('SEDAN');
  const [paintKey, setPaintKey] = useState<PaintKey>('Gulf Blue');
  const [paintLabel, setPaintLabel] = useState('GULF BLUE (#38)');
  const [fuel, setFuel] = useState<FuelType>('ELECTRIC');
  const [dealerId, setDealerId] = useState(dealers[0]?.id ?? 'apex-berlin');
  const [chassisId, setChassisId] = useState('DE-742-10');
  const [status, setStatus] = useState<InspectionStatus>(defaultStatus);
  const [year, setYear] = useState(2025);
  const [mileageKm, setMileageKm] = useState(1200);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [paintMenuOpen, setPaintMenuOpen] = useState(false);
  const paintDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPaintMenuOpen(false);
    if (car && (mode === 'edit' || mode === 'inspect')) {
      setChassisNumber(car.chassisNumber);
      setModelName(car.modelName);
      setManufacturer(car.manufacturer);
      setBodySize(car.bodySize);
      setPaintKey(car.paintKey);
      setPaintLabel(car.paintLabel);
      setFuel(car.fuel);
      setDealerId(car.dealerId);
      setChassisId(car.chassisId);
      setStatus(car.status);
      setYear(car.year);
      setMileageKm(car.mileageKm);
      setNotes(car.notes ?? '');
    } else {
      const randNum = String(Math.floor(650 + Math.random() * 340));
      setChassisNumber(randNum);
      setModelName('PORSCHE 911 TARGA 4S');
      setManufacturer('PORSCHE');
      setBodySize('SEDAN');
      setPaintKey('Irish Green');
      setPaintLabel('Irish Green (#14)');
      setFuel('PETROL');
      setDealerId(dealers[0]?.id ?? 'apex-berlin');
      setChassisId(`DE-${Math.floor(100 + Math.random() * 899)}-${Math.floor(10 + Math.random() * 89)}`);
      setStatus(defaultStatus);
      setYear(2025);
      setMileageKm(450);
      setNotes('Factory heritage delivery inspection completed.');
    }
  }, [isOpen, mode, car, dealers, defaultStatus]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (paintMenuOpen) {
          setPaintMenuOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, paintMenuOpen, onClose]);

  useEffect(() => {
    if (!paintMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        paintDropdownRef.current &&
        !paintDropdownRef.current.contains(e.target as Node)
      ) {
        setPaintMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [paintMenuOpen]);

  if (!isOpen) return null;

  const selectedPaint =
    PAINT_OPTIONS.find((p) => p.key === paintKey) ?? PAINT_OPTIONS[0];
  const selectedMarque =
    MANUFACTURERS.find((m) => m.key === manufacturer) ?? MANUFACTURERS[0];
  const selectedDealer =
    dealers.find((d) => d.id === dealerId) ?? dealers[0];
  const previewSilhouette = silhouetteForBodySize(bodySize, manufacturer);
  const isReadOnly = mode === 'inspect';

  const handlePaintSelect = (key: PaintKey) => {
    const opt = PAINT_OPTIONS.find((p) => p.key === key);
    setPaintKey(key);
    if (opt) {
      setPaintLabel(`${opt.label} (${opt.code})`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
      origin: selectedMarque.origin.split(',')[1]?.trim().toUpperCase() || selectedMarque.origin.toUpperCase(),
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
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="heritage-card relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[6px] p-5 sm:p-6">
        {/* Corner Rivets */}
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
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[13.5px]">
              <div className="p-3 bg-[#F5EFE0] border border-[#D8CCB0] rounded-[4px]">
                <p className="text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
                  CHASSIS ID
                </p>
                <p
                  className="font-semibold text-[#1D2227] mt-0.5 tabular-nums"
                  style={{ fontFamily: 'var(--font-mono-tech)' }}
                >
                  {chassisId}
                </p>
              </div>
              <div className="p-3 bg-[#F5EFE0] border border-[#D8CCB0] rounded-[4px]">
                <p className="text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
                  INSPECTION STATUS
                </p>
                <p className="font-extrabold text-[#1B5836] mt-0.5 uppercase">
                  {status}
                </p>
              </div>
              <div className="p-3 bg-[#F5EFE0] border border-[#D8CCB0] rounded-[4px]">
                <p className="text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
                  MODEL YEAR
                </p>
                <p className="font-extrabold text-[#1D2227] mt-0.5 tabular-nums">
                  {year}
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-[#F5EFE0] border border-[#D8CCB0] rounded-[4px]">
              <p className="text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase mb-1">
                LOGBOOK INSPECTION NOTES
              </p>
              <p className="text-[15px] text-[#2B261F] leading-snug">
                {notes || 'All mechanical, paintwork, and paddock compliance checks passed.'}
              </p>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-[#D8CCB0]">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-[4px] border border-[#C4B593] bg-[#EFE6D2] hover:bg-[#E5DAC1] text-[13px] font-bold tracking-wider text-[#332C22] uppercase cursor-pointer"
              >
                CLOSE
              </button>
              <button
                type="button"
                onClick={onSwitchToEdit}
                className="btn-brass h-9 px-5 rounded-[4px] text-[13px] font-extrabold tracking-wider text-[#221B11] uppercase cursor-pointer"
              >
                EDIT SPECIFICATION
              </button>
            </div>
          </div>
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
                  onChange={(e) => setChassisNumber(e.target.value)}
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
                  onChange={(e) => setModelName(e.target.value)}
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
                  onChange={(e) => setManufacturer(e.target.value as ManufacturerKey)}
                  className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] focus:outline-none focus:border-[#1B5836]"
                >
                  {MANUFACTURERS.map((m) => (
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
                  onChange={(e) => setBodySize(e.target.value as BodySize)}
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
                  onChange={(e) => setFuel(e.target.value as FuelType)}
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

            {/* Paint Work Selector — Custom Select with Color Squares */}
            <div ref={paintDropdownRef}>
              <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                PAINT WORK (FACTORY SWATCH)
              </label>
              <div className="relative">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={paintMenuOpen}
                  onClick={() => setPaintMenuOpen((prev) => !prev)}
                  className="w-full h-9 pl-3 pr-8 bg-[#FFFDF7] border border-[#C2B391] hover:border-[#9E8F6E] rounded-[4px] text-[14px] font-bold text-[#1C2126] flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus:border-[#1B5836] focus:ring-1 focus:ring-[#1B5836]"
                >
                  <span
                    className="w-4 h-4 rounded-[2px] border border-black/25 shrink-0 shadow-inner"
                    style={{ backgroundColor: selectedPaint.hex }}
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {selectedPaint.label} ({selectedPaint.code})
                  </span>
                </button>
                <ChevronDown
                  className={`w-4 h-4 text-[#5A4F3E] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 ${
                    paintMenuOpen ? 'rotate-180' : ''
                  }`}
                />

                {paintMenuOpen && (
                  <div
                    role="listbox"
                    aria-label="Paint work options"
                    className="absolute left-0 right-0 mt-1 z-30 bg-[#FFFDF7] border border-[#B9AA87] rounded-[4px] shadow-lg p-1 space-y-0.5"
                  >
                    {PAINT_OPTIONS.map((opt) => {
                      const selected = paintKey === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            handlePaintSelect(opt.key);
                            setPaintMenuOpen(false);
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-[3px] flex items-center justify-between gap-2 text-[13.5px] font-bold tracking-wide cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#EFE6D2] text-[#1B5836]'
                              : 'text-[#1C2126] hover:bg-[#F5EFE0]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-4 h-4 rounded-[2px] border border-black/25 shrink-0 shadow-inner"
                              style={{ backgroundColor: opt.hex }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{opt.label}</span>
                            <span className="text-[12px] font-semibold text-[#6E6351]">
                              ({opt.code})
                            </span>
                          </span>
                          {selected && (
                            <Check className="w-4 h-4 text-[#1B5836] shrink-0 stroke-[2.8]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
                  PADDOCK DEALER
                </label>
                <select
                  value={dealerId}
                  onChange={(e) => setDealerId(e.target.value)}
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
                  onChange={(e) => setChassisId(e.target.value)}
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
                  onChange={(e) => setStatus(e.target.value as InspectionStatus)}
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
                  onChange={(e) => setYear(Number(e.target.value))}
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
                  onChange={(e) => setMileageKm(Number(e.target.value))}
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
                  onChange={(e) => setPaintLabel(e.target.value)}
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
                onChange={(e) => setNotes(e.target.value)}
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
