import { RotateCcw, X } from 'lucide-react';
import type { DealerLocation } from '../../types/cars';
import type { ActiveFilters } from '../FilterPanel';

/**
 * Props for the ActiveFilterChips bar.
 */
interface ActiveFilterChipsProps {
  o_filters: ActiveFilters;
  o_selected_dealer?: DealerLocation;
  onRemoveChip: (s_category: keyof ActiveFilters, s_value?: string) => void;
  onClearAll: () => void;
}

/**
 * Renders removable filter tag chips and a reset button below the filter grid.
 *
 * @param o_props Active filter state and removal callbacks.
 * @returns Rendered chips bar.
 */
export function ActiveFilterChips({
  o_filters,
  o_selected_dealer,
  onRemoveChip,
  onClearAll,
}: ActiveFilterChipsProps) {
  return (
    <div className="mt-3 pt-2.5 border-t border-[#D6C9AB] flex flex-wrap items-center gap-2">
      {o_filters.manufacturers.length > 0 && (
        <button
          type="button"
          onClick={() => onRemoveChip('manufacturers')}
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
        >
          <span>MAKE: {o_filters.manufacturers.join(', ')}</span>
          <X className="w-3.5 h-3.5 text-[#6D604B]" />
        </button>
      )}

      {o_selected_dealer && (
        <button
          type="button"
          onClick={() => onRemoveChip('dealerId')}
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
        >
          <span>DEALER: {o_selected_dealer.name}</span>
          <X className="w-3.5 h-3.5 text-[#6D604B]" />
        </button>
      )}

      {o_filters.fuels.length > 0 && (
        <button
          type="button"
          onClick={() => onRemoveChip('fuels')}
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
        >
          <span>FUEL: {o_filters.fuels.join(', ')}</span>
          <X className="w-3.5 h-3.5 text-[#6D604B]" />
        </button>
      )}

      {o_filters.bodySizes.length > 0 && (
        <button
          type="button"
          onClick={() => onRemoveChip('bodySizes')}
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
        >
          <span>SIZE: {o_filters.bodySizes.join(', ')}</span>
          <X className="w-3.5 h-3.5 text-[#6D604B]" />
        </button>
      )}

      {o_filters.paints.length > 0 && (
        <button
          type="button"
          onClick={() => onRemoveChip('paints')}
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#E7DEC8] hover:bg-[#DED2B7] border border-[#BFB08E] rounded-[3px] text-[12px] font-bold tracking-wider text-[#2B261E] uppercase cursor-pointer transition-colors"
        >
          <span>COLOR: {o_filters.paints.join(', ').toUpperCase()}</span>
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
  );
}

