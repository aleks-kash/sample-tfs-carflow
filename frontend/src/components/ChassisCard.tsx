import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { ChassisCar, FuelType } from '../types/fleet';
import { MarqueBadge, VehicleSilhouette } from './HeritageIcons';

interface ChassisCardProps {
  car: ChassisCar;
  onEdit: (car: ChassisCar) => void;
  onRemove: (car: ChassisCar) => void;
  onInspect: (car: ChassisCar) => void;
}

const FUEL_PLATE_STYLE: Record<FuelType, { bg: string; border: string }> = {
  ELECTRIC: { bg: '#204A73', border: '#143352' },
  HYBRID: { bg: '#1F5C4D', border: '#133F34' },
  PETROL: { bg: '#9D4520', border: '#6E2D12' },
  DIESEL: { bg: '#3E464E', border: '#262B30' },
};

export function ChassisCard({
  car,
  onEdit,
  onRemove,
  onInspect,
}: ChassisCardProps) {
  const [confirmRemove, setConfirmRemove] = useState(false);

  const fuelStyle = FUEL_PLATE_STYLE[car.fuel];
  const isWhitePaint = car.paintKey === 'Grand Prix White';

  return (
    <article className="heritage-card relative rounded-[6px] px-4 pt-3.5 pb-3.5 flex flex-col justify-between">
      {/* Four Brass Corner Rivets */}
      <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
      <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
      <span className="brass-rivet absolute bottom-2 left-2" aria-hidden="true" />
      <span className="brass-rivet absolute bottom-2 right-2" aria-hidden="true" />

      {/* Top Row: Chassis Title */}
      <div className="flex items-center justify-between gap-2.5 pl-1 pr-0.5">
        <button
          type="button"
          onClick={() => onInspect(car)}
          className="text-left text-[18px] sm:text-[19px] font-extrabold tracking-[0.02em] text-[#1A2026] uppercase leading-tight truncate hover:text-[#1B5836] transition-colors cursor-pointer focus:outline-none focus-visible:underline"
          title={`Inspect ${car.modelName}`}
        >
          CHASSIS #{car.chassisNumber}: {car.modelName}
        </button>
      </div>

      {/* Subheader: Marque Crest + Origin & Inspection Stamp */}
      <div className="mt-1.5 flex items-center justify-between gap-2 pl-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <MarqueBadge manufacturer={car.manufacturer} className="w-5 h-5 shrink-0" />
          <span className="text-[13px] font-bold tracking-[0.06em] text-[#353028] uppercase truncate">
            {car.manufacturer} · {car.origin}
          </span>
        </div>

        <span
          className={`shrink-0 px-2 py-[2px] text-[10.5px] font-bold tracking-[0.07em] uppercase border rounded-[2px] ${
            car.status === 'IN STOCK · INSPECTED'
              ? 'border-[#BFB190] bg-[#F5EEDB] text-[#574D3C]'
              : car.status === 'RESERVED · LOGGED'
                ? 'border-[#B67B43] bg-[#F6E8D4] text-[#844515]'
                : 'border-[#738FA8] bg-[#E8EEF3] text-[#1F4568]'
          }`}
        >
          {car.status}
        </span>
      </div>

      {/* Center Vehicle Silhouette Display */}
      <button
        type="button"
        onClick={() => onInspect(car)}
        aria-label={`View dossier for ${car.modelName}`}
        className="my-2.5 py-1 flex items-center justify-center cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5836] rounded"
      >
        <div className="w-full transition-transform duration-200 group-hover:scale-[1.02]">
          <VehicleSilhouette
            variant={car.silhouette}
            paintHex={car.paintHex}
            isWhitePaint={isWhitePaint}
          />
        </div>
      </button>

      {/* Specification Ledger */}
      <div className="border-t border-[#DED3B7] pt-2.5 space-y-2 text-[13px]">
        {/* Row 1: Size & Paint */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold tracking-[0.07em] text-[#5C5343] uppercase w-9">
              SIZE:
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-[2px] bg-[#EFE6D2] border border-[#C5B694] rounded-[3px] text-[12px] font-extrabold tracking-[0.06em] text-[#28241E] uppercase">
              <span className="w-1 h-1 rounded-full bg-[#9E8B67]" aria-hidden="true" />
              {car.bodySize}
              <span className="w-1 h-1 rounded-full bg-[#9E8B67]" aria-hidden="true" />
            </span>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[12px] font-bold tracking-[0.07em] text-[#5C5343] uppercase">
              PAINT:
            </span>
            <span className="font-bold text-[#222629] tracking-wide truncate">
              {car.paintLabel}
            </span>
            <span
              className="w-3 h-3 rounded-full shrink-0 border border-black/30 shadow-inner"
              style={{
                backgroundColor: isWhitePaint ? '#F4F1E8' : car.paintHex,
              }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Row 2: Fuel Plate & Dealer */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold tracking-[0.07em] text-[#5C5343] uppercase w-9">
              FUEL:
            </span>
            <span
              style={{
                backgroundColor: fuelStyle.bg,
                borderColor: fuelStyle.border,
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-[2px] border rounded-[3px] text-[12px] font-extrabold tracking-[0.07em] text-[#FBF7EC] uppercase shadow-xs"
            >
              <span className="w-1 h-1 rounded-full bg-[#FBF7EC]/70" aria-hidden="true" />
              {car.fuel}
              <span className="w-1 h-1 rounded-full bg-[#FBF7EC]/70" aria-hidden="true" />
            </span>
          </div>

          <span className="text-[12.5px] font-bold tracking-[0.04em] text-[#353028] uppercase truncate">
            {car.dealerName} · {car.dealerCity}
          </span>
        </div>
      </div>

      {/* Card Footer: Chassis ID & Edit/Remove Buttons */}
      <div className="mt-2.5 pt-2.5 border-t border-[#DED3B7] flex items-center justify-between gap-2">
        <span
          className="text-[12px] font-semibold tracking-tight text-[#433C31] tabular-nums"
          style={{ fontFamily: 'var(--font-mono-tech)' }}
        >
          CHASSIS ID: {car.chassisId}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          {!confirmRemove ? (
            <>
              <button
                type="button"
                onClick={() => onEdit(car)}
                className="btn-brass h-7 px-3 rounded-[3px] text-[12px] font-extrabold tracking-[0.07em] text-[#282115] uppercase inline-flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5836]"
              >
                <Pencil className="w-3 h-3" />
                <span>EDIT</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="btn-terracotta h-7 px-3 rounded-[3px] text-[12px] font-extrabold tracking-[0.07em] text-[#FBF7EC] uppercase inline-flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6632A]"
              >
                <Trash2 className="w-3 h-3" />
                <span>REMOVE</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setConfirmRemove(false);
                  onRemove(car);
                }}
                className="h-7 px-2.5 rounded-[3px] bg-[#B42824] hover:bg-[#991F1B] text-[#FBF7EC] text-[11.5px] font-extrabold tracking-wider uppercase cursor-pointer"
              >
                CONFIRM
              </button>
              <button
                type="button"
                onClick={() => setConfirmRemove(false)}
                className="h-7 px-2 rounded-[3px] bg-[#E7DEC8] hover:bg-[#DCD0B4] border border-[#BFB08E] text-[#2E271E] text-[11.5px] font-bold tracking-wider uppercase cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
