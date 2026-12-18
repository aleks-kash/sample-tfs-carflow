import React, { useState } from 'react';
import {
  ArrowRight,
  Download,
  MapPin,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ChassisCar,
  DealerLocation,
  FleetSettings,
  FuelType,
  InspectionStatus,
  ManufacturerKey,
} from '../types/fleet';
import { MANUFACTURERS } from '../data/fleetData';
import { MarqueBadge } from './HeritageIcons';
import { ReferenceCatalogManager } from './ReferenceCatalogManager';

/* ===================== LOGBOOK / DASHBOARD VIEW ===================== */
export function LogbookDashboardView({
  cars,
  dealers,
  onJumpToCatalog,
  onInspectCar,
}: {
  cars: ChassisCar[];
  dealers: DealerLocation[];
  onJumpToCatalog: (filter?: { fuel?: FuelType; manufacturer?: ManufacturerKey }) => void;
  onInspectCar: (car: ChassisCar) => void;
}) {
  const inspectedCount = cars.filter((c) => c.status === 'IN STOCK · INSPECTED').length;
  const electricOrHybrid = cars.filter(
    (c) => c.fuel === 'ELECTRIC' || c.fuel === 'HYBRID'
  ).length;
  const electrifiedPct =
    cars.length > 0 ? Math.round((electricOrHybrid / cars.length) * 100) : 0;

  const fuelCounts: { fuel: FuelType; count: number; color: string }[] = [
    {
      fuel: 'ELECTRIC',
      count: cars.filter((c) => c.fuel === 'ELECTRIC').length,
      color: '#204A73',
    },
    {
      fuel: 'HYBRID',
      count: cars.filter((c) => c.fuel === 'HYBRID').length,
      color: '#1F5C4D',
    },
    {
      fuel: 'PETROL',
      count: cars.filter((c) => c.fuel === 'PETROL').length,
      color: '#B84D24',
    },
    {
      fuel: 'DIESEL',
      count: cars.filter((c) => c.fuel === 'DIESEL').length,
      color: '#464F57',
    },
  ];

  const marqueCounts = MANUFACTURERS.map((m) => ({
    info: m,
    count: cars.filter((c) => c.manufacturer === m.key).length,
  })).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-5">
      {/* Top KPI Ledger Plates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'ACTIVE CATALOG CHASSIS',
            value: String(cars.length),
            sub: 'Verified in live paddock registry',
          },
          {
            label: 'INSPECTED & READY',
            value: `${inspectedCount} / ${cars.length}`,
            sub: 'Cleared for immediate dispatch',
          },
          {
            label: 'ELECTRIFIED FLEET SHARE',
            value: `${electrifiedPct}%`,
            sub: `${electricOrHybrid} Electric & Hybrid chassis`,
          },
          {
            label: 'PADDOCK DEALER HUBS',
            value: String(dealers.length),
            sub: 'Europe · North America · Asia-Pacific',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="heritage-card relative rounded-[6px] px-4 py-3.5"
          >
            <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
            <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
            <p className="text-[11px] font-extrabold tracking-[0.12em] text-[#5F5544] uppercase pl-1">
              {kpi.label}
            </p>
            <p className="text-[32px] font-extrabold text-[#1A2026] leading-tight mt-1 tabular-nums pl-1">
              {kpi.value}
            </p>
            <p className="text-[12.5px] font-semibold text-[#685E4D] mt-0.5 pl-1">
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Propulsion Mix & Marque Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="heritage-filter-plate relative rounded-[6px] p-5">
          <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
          <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[14px] font-extrabold tracking-[0.12em] text-[#352F26] uppercase">
              FUEL PROPULSION LEDGER
            </h2>
            <span className="text-[11.5px] font-bold text-[#6C614E] uppercase">
              CLICK TO FILTER CATALOG
            </span>
          </div>
          <div className="space-y-3">
            {fuelCounts.map((row) => {
              const pct = cars.length > 0 ? Math.round((row.count / cars.length) * 100) : 0;
              return (
                <button
                  key={row.fuel}
                  type="button"
                  onClick={() => onJumpToCatalog({ fuel: row.fuel })}
                  className="w-full text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[13px] font-bold text-[#27231C] mb-1">
                    <span className="tracking-wider group-hover:text-[#1B5836]">
                      {row.fuel}
                    </span>
                    <span className="tabular-nums text-[#584F40]">
                      {row.count} CHASSIS ({pct}%)
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-[3px] bg-[#E5DCC5] border border-[#C7B998] overflow-hidden flex">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: row.color }}
                    />
                    <div className="flex-1 gauge-hatch" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Manufacturer Distribution */}
        <div className="heritage-filter-plate relative rounded-[6px] p-5">
          <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
          <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[14px] font-extrabold tracking-[0.12em] text-[#352F26] uppercase">
              STOCK BY MANUFACTURER
            </h2>
            <span className="text-[11.5px] font-bold text-[#6C614E] uppercase">
              6 HERITAGE MARQUES
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {marqueCounts.map(({ info, count }) => (
              <button
                key={info.key}
                type="button"
                onClick={() => onJumpToCatalog({ manufacturer: info.key })}
                className="p-3 bg-[#FBF7EC] hover:bg-[#F5EEDB] border border-[#CEC0A0] rounded-[4px] text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <MarqueBadge manufacturer={info.key} className="w-5 h-5" />
                  <span className="text-[20px] font-extrabold text-[#1C2126] tabular-nums">
                    {count}
                  </span>
                </div>
                <p className="text-[13px] font-extrabold tracking-wider text-[#26221C] uppercase mt-1.5">
                  {info.key}
                </p>
                <p className="text-[11px] font-semibold text-[#6A604F] truncate">
                  {info.origin}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Logbook Inspection Table */}
      <div className="heritage-card relative rounded-[6px] p-5">
        <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
        <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-[15px] font-extrabold tracking-[0.1em] text-[#222629] uppercase">
            RECENTLY LOGGED CHASSIS INSPECTIONS
          </h2>
          <button
            type="button"
            onClick={() => onJumpToCatalog()}
            className="text-[12.5px] font-extrabold tracking-wider text-[#1B5836] hover:text-[#144329] uppercase inline-flex items-center gap-1 cursor-pointer"
          >
            <span>OPEN FULL CATALOG</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-[#D2C4A5] text-[11.5px] font-extrabold tracking-[0.09em] text-[#605646] uppercase">
                <th className="py-2 pr-3">CHASSIS</th>
                <th className="py-2 pr-3">MODEL</th>
                <th className="py-2 pr-3">FUEL</th>
                <th className="py-2 pr-3">DEALER PADDOCK</th>
                <th className="py-2 pr-3">STATUS</th>
                <th className="py-2 text-right">ID CODE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4D9BF]">
              {cars.slice(0, 6).map((car) => (
                <tr
                  key={car.id}
                  onClick={() => onInspectCar(car)}
                  className="hover:bg-[#F3ECDA] cursor-pointer transition-colors"
                >
                  <td className="py-2.5 pr-3 font-extrabold text-[#1B5836] tabular-nums">
                    #{car.chassisNumber}
                  </td>
                  <td className="py-2.5 pr-3 font-bold text-[#1E2328] uppercase">
                    {car.modelName}
                  </td>
                  <td className="py-2.5 pr-3 font-bold text-[#4A4236] uppercase">
                    {car.fuel}
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-[#554C3D] uppercase">
                    {car.dealerName} · {car.dealerCity}
                  </td>
                  <td className="py-2.5 pr-3 text-[12px] font-bold text-[#5E5443] uppercase">
                    {car.status}
                  </td>
                  <td
                    className="py-2.5 text-right text-[12px] font-semibold text-[#474035] tabular-nums"
                    style={{ fontFamily: 'var(--font-mono-tech)' }}
                  >
                    {car.chassisId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ===================== MANUFACTURERS VIEW ===================== */
export function ManufacturersView({
  cars,
  onSelectMarque,
}: {
  cars: ChassisCar[];
  onSelectMarque: (marque: ManufacturerKey) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {MANUFACTURERS.map((m) => {
        const marqueCars = cars.filter((c) => c.manufacturer === m.key);
        const evCount = marqueCars.filter(
          (c) => c.fuel === 'ELECTRIC' || c.fuel === 'HYBRID'
        ).length;

        return (
          <article
            key={m.key}
            className="heritage-card relative rounded-[6px] p-5 flex flex-col justify-between"
          >
            <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
            <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
            <span className="brass-rivet absolute bottom-2 left-2" aria-hidden="true" />
            <span className="brass-rivet absolute bottom-2 right-2" aria-hidden="true" />

            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MarqueBadge manufacturer={m.key} className="w-7 h-7" />
                  <div>
                    <h2 className="text-[20px] font-extrabold text-[#1C2126] uppercase leading-none">
                      {m.name}
                    </h2>
                    <p className="text-[12px] font-bold tracking-wider text-[#625746] uppercase mt-0.5">
                      {m.origin} · EST. {m.founded}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[14px] font-semibold text-[#484033]">
                {m.specialty}
              </p>

              <div className="mt-4 pt-3 border-t border-[#DED3B7] grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <span className="block text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
                    REGISTERED UNITS
                  </span>
                  <span className="text-[22px] font-extrabold text-[#1C2126] tabular-nums">
                    {marqueCars.length}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
                    EV / HYBRID SPEC
                  </span>
                  <span className="text-[22px] font-extrabold text-[#1B5836] tabular-nums">
                    {evCount}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectMarque(m.key)}
              className="btn-brass mt-4 w-full h-9 rounded-[4px] text-[13px] font-extrabold tracking-[0.07em] text-[#241D12] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>VIEW {m.key} INVENTORY</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>
        );
      })}
    </div>
  );
}

/* ===================== DEALER NETWORK VIEW ===================== */
export function DealerNetworkView({
  dealers,
  cars,
  onSelectDealer,
}: {
  dealers: DealerLocation[];
  cars: ChassisCar[];
  onSelectDealer: (dealerId: string) => void;
}) {
  const [regionFilter, setRegionFilter] = useState<'ALL' | DealerLocation['region']>('ALL');

  const visibleDealers =
    regionFilter === 'ALL'
      ? dealers
      : dealers.filter((d) => d.region === regionFilter);

  return (
    <div className="space-y-4">
      {/* Region Selector Bar */}
      <div className="heritage-filter-plate relative rounded-[6px] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
        <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />

        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#1B5836]" />
          <span className="text-[13px] font-extrabold tracking-[0.1em] text-[#352F26] uppercase">
            PADDOCK DEALER NETWORK ({visibleDealers.length} ACTIVE DEPOTS)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Europe', 'North America', 'Asia-Pacific'] as const).map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setRegionFilter(region)}
              className={`px-3 py-1 rounded-[3px] text-[12px] font-extrabold tracking-wider uppercase cursor-pointer transition-colors ${
                regionFilter === region
                  ? 'bg-[#1A5634] text-[#FBF7EC]'
                  : 'bg-[#E8DFC8] text-[#3C352A] hover:bg-[#DDD1B5]'
              }`}
            >
              {region === 'ALL' ? 'ALL REGIONS' : region}
            </button>
          ))}
        </div>
      </div>

      {/* Dealer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleDealers.map((dealer) => {
          const liveLogged = cars.filter((c) => c.dealerId === dealer.id).length;
          const occupancyPct = Math.min(
            100,
            Math.round(((dealer.baseStock + liveLogged) / dealer.capacity) * 100)
          );

          return (
            <article
              key={dealer.id}
              className="heritage-card relative rounded-[6px] p-4 flex flex-col justify-between"
            >
              <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
              <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />

              <div>
                <div className="flex items-start justify-between gap-2 pl-1">
                  <div>
                    <h3 className="text-[18px] font-extrabold text-[#1C2126] uppercase leading-tight">
                      {dealer.name}
                    </h3>
                    <p className="text-[12.5px] font-bold tracking-wider text-[#5F5545] uppercase">
                      {dealer.city} · {dealer.region}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 bg-[#EFE6D2] border border-[#C5B694] rounded-[3px] text-[11.5px] font-extrabold text-[#1B5836]">
                    AUDIT {dealer.auditGrade}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-[13px] pl-1">
                  <div className="flex justify-between font-bold text-[#4B4336]">
                    <span>PADDOCK LEAD: {dealer.leadName.toUpperCase()}</span>
                    <span className="tabular-nums">EST. {dealer.established}</span>
                  </div>

                  <div className="pt-1">
                    <div className="flex justify-between text-[11.5px] font-bold text-[#5C5343] uppercase mb-1 tabular-nums">
                      <span>CAPACITY UTILIZATION</span>
                      <span>
                        {dealer.baseStock + liveLogged} / {dealer.capacity} ({occupancyPct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full border border-[#BFB08E] overflow-hidden flex bg-[#E6DCBE]">
                      <div
                        className="h-full bg-[#1C5A37]"
                        style={{ width: `${occupancyPct}%` }}
                      />
                      <div className="flex-1 gauge-hatch" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-[#DED3B7] flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#5D5343] uppercase tabular-nums">
                  {liveLogged} CATALOG CHASSIS LISTED
                </span>
                <button
                  type="button"
                  onClick={() => onSelectDealer(dealer.id)}
                  className="btn-brass h-7 px-3 rounded-[3px] text-[12px] font-extrabold tracking-wider text-[#231C11] uppercase cursor-pointer"
                >
                  FILTER STOCK
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* ===================== SETTINGS VIEW ===================== */
export function SettingsView({
  settings,
  onUpdateSettings,
  onExportJson,
  onResetFleet,
}: {
  settings: FleetSettings;
  onUpdateSettings: (next: FleetSettings) => void;
  onExportJson: () => void;
  onResetFleet: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <ReferenceCatalogManager />

      <div className="heritage-card relative rounded-[6px] p-5 sm:p-6">
        <span className="brass-rivet absolute top-2.5 left-2.5" aria-hidden="true" />
        <span className="brass-rivet absolute top-2.5 right-2.5" aria-hidden="true" />
        <span className="brass-rivet absolute bottom-2.5 left-2.5" aria-hidden="true" />
        <span className="brass-rivet absolute bottom-2.5 right-2.5" aria-hidden="true" />

        <div className="flex items-center gap-2 border-b border-[#D4C7A8] pb-3 mb-4">
          <SlidersHorizontal className="w-4 h-4 text-[#1B5836]" />
          <h2 className="text-[18px] font-extrabold tracking-[0.08em] text-[#1C2126] uppercase">
            LOGBOOK &amp; LOGISTICIAN PREFERENCES
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-extrabold tracking-wider text-[#544B3C] uppercase mb-1">
              CHIEF LOGISTICIAN NAME
            </label>
            <input
              type="text"
              value={settings.logisticianName}
              onChange={(e) =>
                onUpdateSettings({ ...settings, logisticianName: e.target.value })
              }
              className="w-full h-9 px-3 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] uppercase focus:outline-none focus:border-[#1B5836]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold tracking-wider text-[#544B3C] uppercase mb-1">
              HEADER BADGE TITLE
            </label>
            <input
              type="text"
              value={settings.logisticianRole}
              onChange={(e) =>
                onUpdateSettings({ ...settings, logisticianRole: e.target.value })
              }
              className="w-full h-9 px-3 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[14px] font-bold text-[#1C2126] uppercase focus:outline-none focus:border-[#1B5836]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold tracking-wider text-[#544B3C] uppercase mb-1">
              ODOMETER UNITS
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['KM', 'MI'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, distanceUnit: unit })}
                  className={`h-9 rounded-[4px] border text-[13px] font-extrabold tracking-wider uppercase cursor-pointer ${
                    settings.distanceUnit === unit
                      ? 'bg-[#1A5634] border-[#134126] text-[#FBF7EC]'
                      : 'bg-[#EFE6D2] border-[#C6B796] text-[#3B3429]'
                  }`}
                >
                  {unit === 'KM' ? 'KILOMETERS (KM)' : 'MILES (MI)'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold tracking-wider text-[#544B3C] uppercase mb-1">
              DEFAULT INSPECTION STAMP
            </label>
            <select
              value={settings.defaultStatus}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultStatus: e.target.value as InspectionStatus,
                })
              }
              className="w-full h-9 px-2.5 bg-[#FFFDF7] border border-[#C2B391] rounded-[4px] text-[13.5px] font-bold text-[#1C2126]"
            >
              <option value="IN STOCK · INSPECTED">IN STOCK · INSPECTED</option>
              <option value="RESERVED · LOGGED">RESERVED · LOGGED</option>
              <option value="IN TRANSIT">IN TRANSIT</option>
            </select>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#DED3B7] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1B5836]" />
            <span className="text-[13.5px] font-bold text-[#2E2820] uppercase">
              DISPLAY FOOTER AUDIT SEAL
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showAuditStamp}
            onClick={() =>
              onUpdateSettings({
                ...settings,
                showAuditStamp: !settings.showAuditStamp,
              })
            }
            className={`mech-switch-track relative inline-flex items-center w-11 h-6 rounded-full border cursor-pointer transition-colors ${
              settings.showAuditStamp
                ? 'bg-[#D7CCB2] border-[#9C8D6D]'
                : 'bg-[#E5DCC5] border-[#BFB294]'
            }`}
          >
            <span
              className={`mech-switch-knob w-4.5 h-4.5 rounded-full transition-transform ${
                settings.showAuditStamp
                  ? 'translate-x-[22px] bg-[#1B5836]'
                  : 'translate-x-[2px] bg-[#B4A78B]'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Data Export & Registry Reset */}
      <div className="heritage-filter-plate relative rounded-[6px] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-extrabold tracking-wider text-[#1C2126] uppercase">
            LOGBOOK ARCHIVE &amp; FACTORY RESTORE
          </h3>
          <p className="text-[13px] font-semibold text-[#5E5443]">
            Export the full chassis ledger as JSON or restore the initial 24 heritage entries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onExportJson}
            className="btn-brass h-9 px-4 rounded-[4px] text-[12.5px] font-extrabold tracking-wider text-[#241D12] uppercase inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>EXPORT JSON</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-terracotta h-9 px-4 rounded-[4px] text-[12.5px] font-extrabold tracking-wider text-[#FBF7EC] uppercase inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>RESTORE DEFAULTS</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetFleet();
                }}
                className="h-9 px-3 rounded-[4px] bg-[#B42824] text-[#FBF7EC] text-[12px] font-extrabold tracking-wider uppercase cursor-pointer"
              >
                CONFIRM RESTORE
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-9 px-3 rounded-[4px] bg-[#EFE6D2] border border-[#C4B593] text-[#2F281E] text-[12px] font-bold uppercase cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
