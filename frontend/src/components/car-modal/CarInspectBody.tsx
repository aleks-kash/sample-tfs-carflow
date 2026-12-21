import type { InspectionStatus } from '../../types/cars';

/**
 * Props for the read-only CarInspectBody view inside CarModal.
 */
interface CarInspectBodyProps {
  s_chassis_id: string;
  s_status: InspectionStatus;
  i_year: number;
  text_notes: string;
  onClose: () => void;
  onSwitchToEdit: () => void;
}

/**
 * Read-only inspection dossier body rendered when CarModal is in `inspect` mode.
 *
 * @param o_props Car inspection fields and action callbacks.
 * @returns Rendered read-only inspection view.
 */
export function CarInspectBody({
  s_chassis_id,
  s_status,
  i_year,
  text_notes,
  onClose,
  onSwitchToEdit,
}: CarInspectBodyProps) {
  return (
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
            {s_chassis_id}
          </p>
        </div>
        <div className="p-3 bg-[#F5EFE0] border border-[#D8CCB0] rounded-[4px]">
          <p className="text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
            INSPECTION STATUS
          </p>
          <p className="font-extrabold text-[#1B5836] mt-0.5 uppercase">
            {s_status}
          </p>
        </div>
        <div className="p-3 bg-[#F5EFE0] border border-[#D8CCB0] rounded-[4px]">
          <p className="text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
            MODEL YEAR
          </p>
          <p className="font-extrabold text-[#1D2227] mt-0.5 tabular-nums">
            {i_year}
          </p>
        </div>
      </div>

      <div className="p-3.5 bg-[#F5EFE0] border border-[#D8CCB0] rounded-[4px]">
        <p className="text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase mb-1">
          LOGBOOK INSPECTION NOTES
        </p>
        <p className="text-[15px] text-[#2B261F] leading-snug">
          {text_notes || 'All mechanical, paintwork, and paddock compliance checks passed.'}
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
  );
}

