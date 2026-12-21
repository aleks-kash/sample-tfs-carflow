import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Filter,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PAINT_OPTIONS } from '../data/carsData';
import type {
  BodySize,
  DealerLocation,
  FuelType,
  ManufacturerKey,
  PaintKey,
} from '../types/cars';
import { ActiveFilterChips } from './filters/ActiveFilterChips';
import { ManufacturerMultiSelect } from './filters/ManufacturerMultiSelect';
import { BodySizeIcon, FuelPropulsionIcon } from './HeritageIcons';

export interface ActiveFilters {
  manufacturers: ManufacturerKey[];
  dealerId: string;
  bodySizes: BodySize[];
  paints: PaintKey[];
  fuels: FuelType[];
}

interface FilterPanelProps {
  filters: ActiveFilters;
  dealers: DealerLocation[];
  manufacturers?: ManufacturerKey[];
  searchQuery: string;
  onSearchChange: (text_query: string) => void;
  onApplyFilters: () => void;
  onAddCarClick: () => void;
  isDirty?: boolean;
  isLoading?: boolean;
  onToggleManufacturer: (s_marque: ManufacturerKey | 'ALL') => void;
  onDealerChange: (s_dealer_id: string) => void;
  onToggleBodySize: (s_size: BodySize) => void;
  onTogglePaint: (s_paint: PaintKey) => void;
  onToggleFuel: (s_fuel: FuelType) => void;
  onRemoveChip: (s_category: keyof ActiveFilters, s_value?: string) => void;
  onClearAll: () => void;
}

const DEFAULT_MANUFACTURER_SWITCHES: { key: ManufacturerKey | 'ALL'; label: string }[] = [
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
  filters: o_filters,
  dealers: a_dealers,
  manufacturers: a_manufacturers,
  searchQuery: text_search_query,
  onSearchChange,
  onApplyFilters,
  onAddCarClick,
  isDirty: is_dirty = false,
  isLoading: is_loading = false,
  onToggleManufacturer,
  onDealerChange,
  onToggleBodySize,
  onTogglePaint,
  onToggleFuel,
  onRemoveChip,
  onClearAll,
}: FilterPanelProps) {
  const [is_expanded, setIsExpanded] = useState<boolean>(true);

  const a_manufacturer_switches: { key: ManufacturerKey | 'ALL'; label: string }[] =
    a_manufacturers && a_manufacturers.length > 0
      ? [
          { key: 'ALL', label: 'ALL' },
          ...a_manufacturers.map((s_mfr) => ({ key: s_mfr, label: s_mfr })),
        ]
      : DEFAULT_MANUFACTURER_SWITCHES;

  const i_active_filter_count =
    o_filters.manufacturers.length +
    (o_filters.dealerId !== 'ALL' ? 1 : 0) +
    o_filters.bodySizes.length +
    o_filters.paints.length +
    o_filters.fuels.length;

  const has_active_filters = i_active_filter_count > 0;
  const o_selected_dealer = a_dealers.find((o_d) => o_d.id === o_filters.dealerId);

  return (
    <section
      aria-label="Cars Filters and Selectors"
      className={`heritage-filter-plate relative rounded-[6px] px-4 sm:px-5 ${
        is_expanded ? 'pt-2.5 pb-3.5' : 'py-2.5'
      }`}
    >
      <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
      <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
      <span className="brass-rivet absolute bottom-2 left-2" aria-hidden="true" />
      <span className="brass-rivet absolute bottom-2 right-2" aria-hidden="true" />

      {/* Header with Collapse Toggle, Search, Apply & Add Car */}
      <div className={`flex flex-wrap items-center gap-3 px-1 ${is_expanded ? 'mb-3' : ''}`}>
        <button
          type="button"
          onClick={() => setIsExpanded((is_prev) => !is_prev)}
          aria-expanded={is_expanded}
          aria-controls="cars-filters-body"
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
          {!is_expanded && i_active_filter_count > 0 && (
            <span className="ml-2 text-[#1B5836] tabular-nums">
              ({i_active_filter_count} ACTIVE)
            </span>
          )}
        </h2>
        <div className="hidden lg:block flex-1 h-2.5 pinstripe-bar" aria-hidden="true" />

        <form
          onSubmit={(o_e) => {
            o_e.preventDefault();
            onApplyFilters();
          }}
          className="flex flex-wrap items-center gap-2 w-full lg:w-auto lg:ml-auto"
        >
          <div className="relative flex-1 sm:w-[215px]">
            <Search className="w-4 h-4 text-[#7D705B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={text_search_query}
              onChange={(o_e) => onSearchChange(o_e.target.value)}
              placeholder="SEARCH MODEL..."
              aria-label="Search model"
              className="w-full h-8 pl-8 pr-7 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-semibold tracking-wider text-[#1C2126] placeholder:text-[#8E816B] focus:outline-none focus:border-[#1A5634] focus:ring-1 focus:ring-[#1A5634]"
            />
            {text_search_query && (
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
            disabled={is_loading}
            className={`h-8 px-3.5 rounded-[4px] text-[#FBF7EC] text-[12.5px] font-extrabold tracking-[0.07em] uppercase inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-55 ${
              is_dirty
                ? 'bg-[#1A5634] hover:bg-[#144429] ring-2 ring-[#D6632A]/70 shadow-sm'
                : 'bg-[#1A5634] hover:bg-[#144429] shadow-xs'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{is_loading ? 'LOADING...' : 'APPLY FILTERS'}</span>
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
          id="cars-filters-body"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1.05fr_1.05fr_1.45fr_1.45fr_1.05fr] gap-4 xl:gap-0 items-start"
        >
          <ManufacturerMultiSelect
            a_selected={o_filters.manufacturers}
            a_options={a_manufacturer_switches}
            onToggle={onToggleManufacturer}
          />

          {/* 2. DEALER LOCATION */}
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
                value={o_filters.dealerId}
                onChange={(o_e) => onDealerChange(o_e.target.value)}
                className="w-full appearance-none h-9 pl-3 pr-8 bg-[#FBF7EC] border border-[#BEB08E] rounded-[4px] text-[13.5px] font-bold text-[#222629] tracking-wide cursor-pointer focus:outline-none focus:border-[#1A5634] focus:ring-1 focus:ring-[#1A5634]"
              >
                <option value="ALL">All Paddock Dealers ({a_dealers.length})</option>
                {a_dealers.map((o_dealer) => (
                  <option key={o_dealer.id} value={o_dealer.id}>
                    {o_dealer.name} · {o_dealer.city}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#5A4F3E] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* 3. BODY SIZE */}
          <div className="xl:px-4 xl:border-r xl:border-[#D4C7A8]">
            <p className="text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2">
              BODY SIZE
            </p>
            <div className="flex items-center justify-between gap-1">
              {BODY_SIZES.map((s_size) => {
                const is_active = o_filters.bodySizes.includes(s_size);
                return (
                  <button
                    key={s_size}
                    type="button"
                    aria-pressed={is_active}
                    onClick={() => onToggleBodySize(s_size)}
                    className={`flex flex-col items-center justify-center gap-1 px-1.5 py-1 rounded-[4px] border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634] ${
                      is_active
                        ? 'bg-[#E3ECD8] border-[#1B5836] shadow-inner'
                        : 'border-transparent hover:bg-[#E8DFC8] hover:border-[#C9BC9B]'
                    }`}
                  >
                    <BodySizeIcon size={s_size} active={is_active} />
                    <span
                      className={`text-[10px] font-bold tracking-[0.05em] uppercase leading-none ${
                        is_active ? 'text-[#1B5836]' : 'text-[#4C4438]'
                      }`}
                    >
                      {s_size}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. PAINT WORK (COLOR) */}
          <div className="xl:px-4 xl:border-r xl:border-[#D4C7A8]">
            <p className="text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2">
              PAINT WORK (COLOR)
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {PAINT_OPTIONS.map((o_paint) => {
                const is_active = o_filters.paints.includes(o_paint.key);
                return (
                  <button
                    key={o_paint.key}
                    type="button"
                    aria-pressed={is_active}
                    onClick={() => onTogglePaint(o_paint.key)}
                    style={{ backgroundColor: o_paint.hex }}
                    className={`relative h-[24px] px-1.5 rounded-[3px] border flex items-center gap-1 text-[11px] font-bold tracking-wide transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6632A] ${
                      o_paint.textDark
                        ? 'text-[#1E2226] border-[#B8AA8B]'
                        : 'text-[#FBF7EC] border-black/25'
                    } ${
                      is_active
                        ? 'ring-2 ring-[#D6632A] ring-offset-1 ring-offset-[#F3ECDA] scale-[1.02]'
                        : 'opacity-95 hover:opacity-100'
                    }`}
                  >
                    {is_active ? (
                      <Check
                        className={`w-3 h-3 shrink-0 stroke-[3] ${
                          o_paint.textDark ? 'text-[#1B5836]' : 'text-[#FBF7EC]'
                        }`}
                      />
                    ) : (
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          o_paint.textDark ? 'bg-[#7A6F5B]' : 'bg-[#FBF7EC]/75'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate leading-none">{o_paint.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. FUEL PROPULSION */}
          <div className="xl:pl-4">
            <p className="text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2">
              FUEL PROPULSION
            </p>
            <div className="grid grid-cols-4 gap-1">
              {FUEL_TYPES.map((s_fuel) => {
                const is_active = o_filters.fuels.includes(s_fuel);
                return (
                  <button
                    key={s_fuel}
                    type="button"
                    aria-pressed={is_active}
                    onClick={() => onToggleFuel(s_fuel)}
                    className={`flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-[4px] border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634] ${
                      is_active
                        ? 'bg-[#E3ECD8] border-[#1B5836] shadow-inner'
                        : 'border-transparent hover:bg-[#E8DFC8] hover:border-[#C9BC9B]'
                    }`}
                  >
                    <FuelPropulsionIcon fuel={s_fuel} active={is_active} />
                    <span
                      className={`text-[10px] font-bold tracking-[0.05em] uppercase leading-none ${
                        is_active ? 'text-[#1B5836]' : 'text-[#4C4438]'
                      }`}
                    >
                      {s_fuel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {has_active_filters && (
        <ActiveFilterChips
          o_filters={o_filters}
          o_selected_dealer={o_selected_dealer}
          onRemoveChip={onRemoveChip}
          onClearAll={onClearAll}
        />
      )}
    </section>
  );
}
