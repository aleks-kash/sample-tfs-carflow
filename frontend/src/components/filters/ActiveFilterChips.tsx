/**
 * Descriptor for a single active filter chip.
 */
export interface ActiveFilterChip {
  /** Unique React key for the chip. */
  s_key: string;
  /** Uppercase display label (e.g. "FUEL: ELECTRIC"). */
  text_label: string;
  /** Callback invoked when the chip's remove button is clicked. */
  onRemove: () => void;
}

/**
 * Props for the ActiveFilterChips component.
 */
interface ActiveFilterChipsProps {
  /** Active filter chips to display. */
  a_chips: ActiveFilterChip[];
  /** Callback invoked when "Reset all" is clicked. */
  onResetAll: () => void;
}

/**
 * Displays removable active filter chips and a reset-all control.
 *
 * @param o_props Component props.
 * @returns Rendered chips bar or null when no filters are active.
 */
export function ActiveFilterChips(o_props: ActiveFilterChipsProps) {
  if (o_props.a_chips.length === 0) {
    return null;
  }

  return (
    <div className="active-chips-row">
      {o_props.a_chips.map((o_chip) => (
        <span key={o_chip.s_key} className="active-chip">
          <span>{o_chip.text_label}</span>
          <button
            type="button"
            className="active-chip-remove"
            onClick={o_chip.onRemove}
            aria-label={`Remove ${o_chip.text_label}`}
          >
            ×
          </button>
        </span>
      ))}
      <button type="button" className="btn-reset-all" onClick={o_props.onResetAll}>
        RESET ALL
      </button>
    </div>
  );
}

