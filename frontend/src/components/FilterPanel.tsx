import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Filter,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  BodySize,
  DealerLocation,
  FuelType,
  ManufacturerKey,
  PaintKey,
} from '../types/cars';
import { PAINT_OPTIONS } from '../data/carsData';
import { BodySizeIcon, FuelPropulsionIcon, MarqueBadge } from './HeritageIcons';

export interface ActiveFilters {
  manufacturers: ManufacturerKey[];
  dealerId: string; // 'ALL' or dealer id
  bodySizes: BodySize[];
  paints: PaintKey[];
  fuels: FuelType[];
}

interface FilterPanelProps {
  filters: ActiveFilters;
  dealers: DealerLocation[];
  manufacturers?: ManufacturerKey[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onApplyFilters: () => void;
  onAddCarClick: () => void;
  isDirty?: boolean;
  isLoading?: boolean;
  onToggleManufacturer: (marque: ManufacturerKey | 'ALL') => void;
  onDealerChange: (dealerId: string) => void;
  onToggleBodySize: (size: BodySize) => void;
  onTogglePaint: (paint: PaintKey) => void;
  onToggleFuel: (fuel: FuelType) => void;
  onRemoveChip: (category: keyof ActiveFilters, value?: string) => void;
  onClearAll: () => void;
}

const MANUFACTURER_SWITCHES: { key: ManufacturerKey | 'ALL'; label: string }[] = [
  { key: 'ALL', label: 'ALL' },
  { key: 'PORSCHE', label: 'PORSCHE' },
  { key: 'BMW', label: 'BMW' },
  { key: 'TOYOTA', label: 'TOYOTA' },
  { key: 'TESLA', label: 'TESLA' },
  { key: 'FORD', label: 'FORD' },
  { key: 'VOLVO', label: 'VOLVO' },
];

const BODY_SIZES: BodySize[] = ['COMPACT', 'SEDAN', 'SUV', 'TRUCK', 'VAN'];

const FUEL_TYPES: FuelType[] = ['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID'];

export function FilterPanel({
  filters,
  dealers,
  manufacturers,
  searchQuery,
  onSearchChange,
  onApplyFilters,
  onAddCarClick,
  isDirty = false,
  isLoading = false,
  onToggleManufacturer,
  onDealerChange,
  onToggleBodySize,
  onTogglePaint,
  onToggleFuel,
  onRemoveChip,
  onClearAll,
}: FilterPanelProps) {
  const a_manufacturer_switches: { key: ManufacturerKey | 'ALL'; label: string }[] =
    manufacturers && manufacturers.length > 0
      ? [
          { key: 'ALL', label: 'ALL' },
          ...manufacturers.map((s_mfr) => ({ key: s_mfr, label: s_mfr })),
        ]
      : MANUFACTURER_SWITCHES;
  const [is_expanded, setIsExpanded] = useState(true);
  const [is_marque_menu_open, setMarqueMenuOpen] = useState(false);
  const o_marque_dropdown_ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!is_marque_menu_open) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        o_marque_dropdown_ref.current &&
        !o_marque_dropdown_ref.current.contains(e.target as Node)
      ) {
        setMarqueMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMarqueMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [is_marque_menu_open]);

  const is_all_manufacturers = filters.manufacturers.length === 0;

  const text_manufacturer_summary = is_all_manufacturers
    ? `All Manufacturers (${a_manufacturer_switches.length - 1})`
    : filters.manufacturers.length <= 2
      ? filters.manufacturers.join(', ')
      : `${filters.manufacturers.length} Manufacturers Selected`;

  const activeFilterCount =
    filters.manufacturers.length +
    (filters.dealerId !== 'ALL' ? 1 : 0) +
    filters.bodySizes.length +
    filters.paints.length +
    filters.fuels.length;

  const hasActiveFilters = activeFilterCount > 0;

  const selectedDealer = dealers.find((d) => d.id === filters.dealerId);

  return (
    <section
      aria-label="Fleet Filters and Selectors"
      className={`heritage-filter-plate relative rounded-[6px] px-4 sm:px-5 ${
        is_expanded ? 'pt-2.5 pb-3.5' : 'py-2.5'
      }`}
    >
      {/* Four Brass Corner Rivets */}
      <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
      <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
      <span className="brass-rivet absolute bottom-2 left-2" aria-hidden="true" />
      <span className="brass-rivet absolute bottom-2 right-2" aria-hidden="true" />

      {/* Pinstripe Section Header with Collapse/Expand Toggle, Search, Apply & Add Car */}
      <div className={`flex flex-wrap items-center gap-3 px-1 ${is_expanded ? 'mb-3' : ''}`}>
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={is_expanded}
          aria-controls="fleet-filters-body"
          className="btn-brass h-8 px-2.5 rounded-[3px] text-[11.5px] font-extrabold tracking-[0.08em] text-[#241D12] uppercase inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634]"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{is_expanded ? 'HIDE' : 'SHOW'}</span>
          {is_expanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        <h2 className="text-[12px] font-extrabold tracking-[0.14em] text-[#4B4235] uppercase whitespace-nowrap">
          FILTERS &amp; SELECTORS
          {!is_expanded && activeFilterCount > 0 && (
            <span className="ml-2 text-[#1B5836] tabular-nums">
              ({activeFilterCount} ACTIVE)
            </span>
          )}
        </h2>
        <div className="hidden lg:block flex-1 h-2.5 pinstripe-bar" aria-hidden="true" />

        {/* Search Input + Apply Filters + Add Car */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onApplyFilters();
          }}
          className="flex flex-wrap items-center gap-2 w-full lg:w-auto lg:ml-auto"
        >
          <div className="relative flex-1 sm:w-[215px]">
            <Search className="w-4 h-4 text-[#7D705B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="SEARCH MODEL..."
              aria-label="Search model"
              className="w-full h-8 pl-8 pr-7 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-semibold tracking-wider text-[#1C2126] placeholder:text-[#8E816B] focus:outline-none focus:border-[#1A5634] focus:ring-1 focus:ring-[#1A5634]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7A6E59] hover:text-[#1C2126] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`h-8 px-3.5 rounded-[4px] text-[#FBF7EC] text-[12.5px] font-extrabold tracking-[0.07em] uppercase inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-55 ${
              isDirty
                ? 'bg-[#1A5634] hover:bg-[#144429] ring-2 ring-[#D6632A]/70 shadow-sm'
                : 'bg-[#1A5634] hover:bg-[#144429] shadow-xs'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{isLoading ? 'LOADING...' : 'APPLY FILTERS'}</span>
          </button>

          <button
            type="button"
            onClick={onAddCarClick}
            className="btn-terracotta h-8 px-3.5 rounded-[4px] text-[#FBF7EC] text-[12.5px] font-bold tracking-[0.06em] uppercase flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#D6632A]"
          >
            <Plus className="w-4 h-4 stroke-[2.8]" />
            <span>ADD CAR</span>
          </button>
        </form>
      </div>

      {/* 5-Column Technical Filter Grid */}
      {is_expanded && (
      <div
        id="fleet-filters-body"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1.05fr_1.05fr_1.45fr_1.45fr_1.05fr] gap-4 xl:gap-0 items-start"
      >
        {/* 1. MANUFACTURER — Select Dropdown with Mechanical Toggle Switches */}
        <div className="xl:pr-4 xl:border-r xl:border-[#D4C7A8]" ref={o_marque_dropdown_ref}>
          <p className="text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2">
            MANUFACTURER
          </p>
          <div className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={is_marque_menu_open}
              onClick={() => setMarqueMenuOpen((prev) => !prev)}
              className="w-full h-9 pl-3 pr-8 bg-[#FBF7EC] border border-[#BEB08E] hover:border-[#9E8F6E] rounded-[4px] text-[13.5px] font-bold text-[#222629] tracking-wide text-left truncate cursor-pointer focus:outline-none focus:border-[#1A5634] focus:ring-1 focus:ring-[#1A5634]"
            >
              {text_manufacturer_summary}
            </button>
            <ChevronDown
              className={`w-4 h-4 text-[#5A4F3E] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 ${
                is_marque_menu_open ? 'rotate-180' : ''
              }`}
            />

            {is_marque_menu_open && (
              <div
                role="listbox"
                aria-label="Manufacturer toggles"
                className="absolute left-0 right-0 mt-1.5 z-30 bg-[#FBF7EC] border border-[#B9AA87] rounded-[5px] shadow-lg p-1.5 space-y-0.5 min-w-[215px]"
              >
                {a_manufacturer_switches.map((item) => {
                  const isOn =
                    item.key === 'ALL'
                      ? is_all_manufacturers
                      : filters.manufacturers.includes(item.key);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="switch"
                      aria-checked={isOn}
                      onClick={() => onToggleManufacturer(item.key)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[3px] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634] ${
                        isOn
                          ? 'bg-[#EFE6D2] text-[#1B5836]'
                          : 'text-[#3A3329] hover:bg-[#F3ECDA]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        {item.key !== 'ALL' ? (
                          <MarqueBadge
                            manufacturer={item.key}
                            className="w-4 h-4 shrink-0"
                          />
                        ) : (
                          <span
                            className="w-4 h-4 rounded-full border border-[#A99B7B] bg-[#E8DFC8] flex items-center justify-center text-[9px] font-extrabold text-[#4B4235] shrink-0"
                            aria-hidden="true"
                          >
                            *
                          </span>
                        )}
                        <span className="text-[12.5px] font-extrabold tracking-[0.06em] uppercase truncate">
                          {item.key === 'ALL' ? 'ALL MANUFACTURERS' : item.label}
                        </span>
                      </span>

                      <span
                        className={`mech-switch-track relative inline-flex items-center w-9 h-[20px] rounded-full border shrink-0 transition-colors duration-150 ${
                          isOn
                            ? 'bg-[#D7CCB2] border-[#9C8D6D]'
                            : 'bg-[#E5DCC5] border-[#BFB294]'
                        }`}
                      >
                        <span
                          className={`mech-switch-knob w-4 h-4 rounded-full transition-transform duration-150 ${
                            isOn
                              ? 'translate-x-[17px] bg-[#1B5836]'
                              : 'translate-x-[2px] bg-[#BFB398]'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 2. DEALER LOCATION — Heritage Select */}
        <div className="xl:px-4 xl:border-r xl:border-[#D4C7A8]">
          <label
            htmlFor="dealer-location-select"
            className="block text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2"
          >
            DEALER LOCATION
          </label>
          <div className="relative">
            <select
              id="dealer-location-select"
              value={filters.dealerId}
              onChange={(e) => onDealerChange(e.target.value)}
              className="w-full appearance-none h-9 pl-3 pr-8 bg-[#FBF7EC] border border-[#BEB08E] rounded-[4px] text-[13.5px] font-bold text-[#222629] tracking-wide cursor-pointer focus:outline-none focus:border-[#1A5634] focus:ring-1 focus:ring-[#1A5634]"
            >
              <option value="ALL">All Paddock Dealers ({dealers.length})</option>
              {dealers.map((dealer) => (
                <option key={dealer.id} value={dealer.id}>
                  {dealer.name} · {dealer.city}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#5A4F3E] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* 3. BODY SIZE — Silhouette Selector Row */}
        <div className="xl:px-4 xl:border-r xl:border-[#D4C7A8]">
          <p className="text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2">
            BODY SIZE
          </p>
          <div className="flex items-center justify-between gap-1">
            {BODY_SIZES.map((size) => {
              const active = filters.bodySizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleBodySize(size)}
                  className={`flex flex-col items-center justify-center gap-1 px-1.5 py-1 rounded-[4px] border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634] ${
                    active
                      ? 'bg-[#E3ECD8] border-[#1B5836] shadow-inner'
                      : 'border-transparent hover:bg-[#E8DFC8] hover:border-[#C9BC9B]'
                  }`}
                >
                  <BodySizeIcon size={size} active={active} />
                  <span
                    className={`text-[10px] font-bold tracking-[0.05em] uppercase leading-none ${
                      active ? 'text-[#1B5836]' : 'text-[#4C4438]'
                    }`}
                  >
                    {size}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. PAINT WORK (COLOR) — Vintage Enamel Swatch Plates */}
        <div className="xl:px-4 xl:border-r xl:border-[#D4C7A8]">
          <p className="text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2">
            PAINT WORK (COLOR)
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {PAINT_OPTIONS.map((paint) => {
              const active = filters.paints.includes(paint.key);
              return (
                <button
                  key={paint.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onTogglePaint(paint.key)}
                  style={{ backgroundColor: paint.hex }}
                  className={`relative h-[24px] px-1.5 rounded-[3px] border flex items-center gap-1 text-[11px] font-bold tracking-wide transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6632A] ${
                    paint.textDark
                      ? 'text-[#1E2226] border-[#B8AA8B]'
                      : 'text-[#FBF7EC] border-black/25'
                  } ${
                    active
                      ? 'ring-2 ring-[#D6632A] ring-offset-1 ring-offset-[#F3ECDA] scale-[1.02]'
                      : 'opacity-95 hover:opacity-100'
                  }`}
                >
                  {active ? (
                    <Check
                      className={`w-3 h-3 shrink-0 stroke-[3] ${
                        paint.textDark ? 'text-[#1B5836]' : 'text-[#FBF7EC]'
                      }`}
                    />
                  ) : (
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        paint.textDark ? 'bg-[#7A6F5B]' : 'bg-[#FBF7EC]/75'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate leading-none">{paint.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. FUEL PROPULSION — Icon Controls */}
        <div className="xl:pl-4">
          <p className="text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2">
            FUEL PROPULSION
          </p>
          <div className="grid grid-cols-4 gap-1">
            {FUEL_TYPES.map((fuel) => {
              const active = filters.fuels.includes(fuel);
              return (
                <button
                  key={fuel}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleFuel(fuel)}
                  className={`flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-[4px] border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634] ${
                    active
                      ? 'bg-[#E3ECD8] border-[#1B5836] shadow-inner'
                      : 'border-transparent hover:bg-[#E8DFC8] hover:border-[#C9BC9B]'
                  }`}
                >
                  <FuelPropulsionIcon fuel={fuel} active={active} />
                  <span
                    className={`text-[10px] font-bold tracking-[0.05em] uppercase leading-none ${
                      active ? 'text-[#1B5836]' : 'text-[#4C4438]'
                    }`}
                  >
                    {fuel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* Active Filter Tags Row */}
      {hasActiveFilters && (
        <div className="mt-3 pt-2.5 border-t border-[#D6C9AB] flex flex-wrap items-center gap-2">
          {filters.manufacturers.length > 0 && (
            <button
              type="button"
              onClick={() => onRemoveChip('manufacturers')}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
            >
              <span>MAKE: {filters.manufacturers.join(', ')}</span>
              <X className="w-3.5 h-3.5 text-[#6D604B]" />
            </button>
          )}

          {selectedDealer && (
            <button
              type="button"
              onClick={() => onRemoveChip('dealerId')}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
            >
              <span>DEALER: {selectedDealer.name}</span>
              <X className="w-3.5 h-3.5 text-[#6D604B]" />
            </button>
          )}

          {filters.fuels.length > 0 && (
            <button
              type="button"
              onClick={() => onRemoveChip('fuels')}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
            >
              <span>FUEL: {filters.fuels.join(', ')}</span>
              <X className="w-3.5 h-3.5 text-[#6D604B]" />
            </button>
          )}

          {filters.bodySizes.length > 0 && (
            <button
              type="button"
              onClick={() => onRemoveChip('bodySizes')}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
            >
              <span>SIZE: {filters.bodySizes.join(', ')}</span>
              <X className="w-3.5 h-3.5 text-[#6D604B]" />
            </button>
          )}

          {filters.paints.length > 0 && (
            <button
              type="button"
              onClick={() => onRemoveChip('paints')}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
            >
              <span>COLOR: {filters.paints.join(', ').toUpperCase()}</span>
              <X className="w-3.5 h-3.5 text-[#6D604B]" />
            </button>
          )}

          <button
            type="button"
            onClick={onClearAll}
            className="ml-auto inline-flex items-center gap-1 text-[12px] font-bold tracking-wider text-[#9A421A] hover:text-[#763010] uppercase cursor-pointer px-1.5 py-0.5"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}
    </section>
  );
}
