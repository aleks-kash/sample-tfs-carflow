import React, { useState } from 'react';
import {
  ArrowRight,
  MapPin,
} from 'lucide-react';
import {
  ChassisCar,
  DealerLocation,
  ManufacturerKey,
} from '../types/fleet';
import { MANUFACTURERS } from '../data/fleetData';
import { MarqueBadge } from './HeritageIcons';
import { ReferenceCatalogManager } from './ReferenceCatalogManager';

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
export function SettingsView() {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <ReferenceCatalogManager />
    </div>
  );
}
