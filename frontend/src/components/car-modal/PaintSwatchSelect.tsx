import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { PAINT_OPTIONS } from '../../data/carsData';
import type { PaintKey } from '../../types/cars';

/**
 * Props for the PaintSwatchSelect dropdown component.
 */
interface PaintSwatchSelectProps {
  s_paint_key: PaintKey;
  onSelect: (s_key: PaintKey) => void;
}

/**
 * Custom dropdown selector for heritage factory paint swatches with color previews.
 *
 * @param o_props Selected paint key and selection callback.
 * @returns Rendered paint swatch dropdown.
 */
export function PaintSwatchSelect({ s_paint_key, onSelect }: PaintSwatchSelectProps) {
  const [is_open, setOpen] = useState<boolean>(false);
  const o_dropdown_ref = useRef<HTMLDivElement>(null);

  const o_selected =
    PAINT_OPTIONS.find((o_opt) => o_opt.key === s_paint_key) ?? PAINT_OPTIONS[0];

  useEffect(() => {
    if (!is_open) return;
    const handleOutsideClick = (o_e: MouseEvent) => {
      if (o_dropdown_ref.current && !o_dropdown_ref.current.contains(o_e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (o_e: KeyboardEvent) => {
      if (o_e.key === 'Escape') {
        o_e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [is_open]);

  return (
    <div ref={o_dropdown_ref}>
      <label className="block text-[11px] font-extrabold tracking-wider text-[#4C4438] uppercase mb-1">
        PAINT WORK (FACTORY SWATCH)
      </label>
      <div className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={is_open}
          onClick={() => setOpen((is_prev) => !is_prev)}
          className="w-full h-9 pl-3 pr-8 bg-[#FFFDF7] border border-[#C2B391] hover:border-[#9E8F6E] rounded-[4px] text-[14px] font-bold text-[#1C2126] flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus:border-[#1B5836] focus:ring-1 focus:ring-[#1B5836]"
        >
          <span
            className="w-4 h-4 rounded-[2px] border border-black/25 shrink-0 shadow-inner"
            style={{ backgroundColor: o_selected.hex }}
            aria-hidden="true"
          />
          <span className="truncate">
            {o_selected.label} ({o_selected.code})
          </span>
        </button>
        <ChevronDown
          className={`w-4 h-4 text-[#5A4F3E] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 ${
            is_open ? 'rotate-180' : ''
          }`}
        />

        {is_open && (
          <div
            role="listbox"
            aria-label="Paint work options"
            className="absolute left-0 right-0 mt-1 z-30 bg-[#FFFDF7] border border-[#B9AA87] rounded-[4px] shadow-lg p-1 space-y-0.5"
          >
            {PAINT_OPTIONS.map((o_opt) => {
              const is_selected = s_paint_key === o_opt.key;
              return (
                <button
                  key={o_opt.key}
                  type="button"
                  role="option"
                  aria-selected={is_selected}
                  onClick={() => {
                    onSelect(o_opt.key);
                    setOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-[3px] flex items-center justify-between gap-2 text-[13.5px] font-bold tracking-wide cursor-pointer transition-colors ${
                    is_selected
                      ? 'bg-[#EFE6D2] text-[#1B5836]'
                      : 'text-[#1C2126] hover:bg-[#F5EFE0]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-4 h-4 rounded-[2px] border border-black/25 shrink-0 shadow-inner"
                      style={{ backgroundColor: o_opt.hex }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{o_opt.label}</span>
                    <span className="text-[12px] font-semibold text-[#6E6351]">
                      ({o_opt.code})
                    </span>
                  </span>
                  {is_selected && (
                    <Check className="w-4 h-4 text-[#1B5836] shrink-0 stroke-[2.8]" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

