import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ManufacturerKey } from '../../types/cars';
import { MarqueBadge } from '../HeritageIcons';

/**
 * Props for the ManufacturerMultiSelect dropdown component.
 */
interface ManufacturerMultiSelectProps {
  a_selected: ManufacturerKey[];
  a_options: { key: ManufacturerKey | 'ALL'; label: string }[];
  onToggle: (s_marque: ManufacturerKey | 'ALL') => void;
}

/**
 * Multi-select manufacturer dropdown with mechanical toggle switches.
 *
 * @param o_props Selected manufacturers, option list, and toggle callback.
 * @returns Rendered manufacturer filter column.
 */
export function ManufacturerMultiSelect({
  a_selected,
  a_options,
  onToggle,
}: ManufacturerMultiSelectProps) {
  const [is_open, setOpen] = useState<boolean>(false);
  const o_dropdown_ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!is_open) return;
    const handleOutsideClick = (o_e: MouseEvent) => {
      if (o_dropdown_ref.current && !o_dropdown_ref.current.contains(o_e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (o_e: KeyboardEvent) => {
      if (o_e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [is_open]);

  const is_all = a_selected.length === 0;
  const text_summary = is_all
    ? `All Manufacturers (${a_options.length - 1})`
    : a_selected.length <= 2
      ? a_selected.join(', ')
      : `${a_selected.length} Manufacturers Selected`;

  return (
    <div className="xl:pr-4 xl:border-r xl:border-[#D4C7A8]" ref={o_dropdown_ref}>
      <p className="text-[11px] font-extrabold tracking-[0.11em] text-[#433B30] uppercase mb-2">
        MANUFACTURER
      </p>
      <div className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={is_open}
          onClick={() => setOpen((is_prev) => !is_prev)}
          className="w-full h-9 pl-3 pr-8 bg-[#FBF7EC] border border-[#BEB08E] hover:border-[#9E8F6E] rounded-[4px] text-[13.5px] font-bold text-[#222629] tracking-wide text-left truncate cursor-pointer focus:outline-none focus:border-[#1A5634] focus:ring-1 focus:ring-[#1A5634]"
        >
          {text_summary}
        </button>
        <ChevronDown
          className={`w-4 h-4 text-[#5A4F3E] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 ${
            is_open ? 'rotate-180' : ''
          }`}
        />

        {is_open && (
          <div
            role="listbox"
            aria-label="Manufacturer toggles"
            className="absolute left-0 right-0 mt-1.5 z-30 bg-[#FBF7EC] border border-[#B9AA87] rounded-[5px] shadow-lg p-1.5 space-y-0.5 min-w-[215px]"
          >
            {a_options.map((o_item) => {
              const is_on =
                o_item.key === 'ALL' ? is_all : a_selected.includes(o_item.key);
              return (
                <button
                  key={o_item.key}
                  type="button"
                  role="switch"
                  aria-checked={is_on}
                  onClick={() => onToggle(o_item.key)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[3px] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634] ${
                    is_on
                      ? 'bg-[#EFE6D2] text-[#1B5836]'
                      : 'text-[#3A3329] hover:bg-[#F3ECDA]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {o_item.key !== 'ALL' ? (
                      <MarqueBadge manufacturer={o_item.key} className="w-4 h-4 shrink-0" />
                    ) : (
                      <span
                        className="w-4 h-4 rounded-full border border-[#A99B7B] bg-[#E8DFC8] flex items-center justify-center text-[9px] font-extrabold text-[#4B4235] shrink-0"
                        aria-hidden="true"
                      >
                        *
                      </span>
                    )}
                    <span className="text-[12.5px] font-extrabold tracking-[0.06em] uppercase truncate">
                      {o_item.key === 'ALL' ? 'ALL MANUFACTURERS' : o_item.label}
                    </span>
                  </span>

                  <span
                    className={`mech-switch-track relative inline-flex items-center w-9 h-[20px] rounded-full border shrink-0 transition-colors duration-150 ${
                      is_on
                        ? 'bg-[#D7CCB2] border-[#9C8D6D]'
                        : 'bg-[#E5DCC5] border-[#BFB294]'
                    }`}
                  >
                    <span
                      className={`mech-switch-knob w-4 h-4 rounded-full transition-transform duration-150 ${
                        is_on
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
  );
}

