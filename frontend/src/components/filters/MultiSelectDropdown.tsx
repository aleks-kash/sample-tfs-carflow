import { useEffect, useRef, useState } from 'react';

/**
 * Option item for MultiSelectDropdown.
 */
export interface DropdownOption {
  /** Underlying string value. */
  s_value: string;
  /** Human-readable option label. */
  text_label: string;
}

/**
 * Props for the MultiSelectDropdown component.
 */
interface MultiSelectDropdownProps {
  /** Label shown when no items are selected (e.g. "All Dealers"). */
  text_all_label: string;
  /** Available options. */
  a_options: DropdownOption[];
  /** Currently selected option values. */
  a_selected: string[];
  /** Callback invoked with updated selection array. */
  onChange: (a_next: string[]) => void;
}

/**
 * Select-styled button opening a checkbox popover that closes on outside click.
 *
 * @param o_props Component props.
 * @returns Rendered multi-select dropdown.
 */
export function MultiSelectDropdown(o_props: MultiSelectDropdownProps) {
  const { text_all_label, a_options, a_selected, onChange } = o_props;
  const [is_open, setOpen] = useState<boolean>(false);
  const o_container_ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!is_open) {
      return;
    }

    const handleOutsideClick = (o_event: MouseEvent): void => {
      if (
        o_container_ref.current &&
        !o_container_ref.current.contains(o_event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [is_open]);

  const handleToggle = (s_value: string): void => {
    const is_present = a_selected.includes(s_value);
    const a_next = is_present
      ? a_selected.filter((s_item) => s_item !== s_value)
      : [...a_selected, s_value];
    onChange(a_next);
  };

  const text_button_label =
    a_selected.length === 0
      ? `${text_all_label} (${a_options.length})`
      : `${a_selected.length} Selected`;

  return (
    <div className="multi-dropdown" ref={o_container_ref}>
      <button
        type="button"
        className="multi-dropdown-trigger"
        onClick={() => setOpen((is_prev) => !is_prev)}
        aria-expanded={is_open}
      >
        <span>{text_button_label}</span>
        <span className="multi-dropdown-caret">▾</span>
      </button>

      {is_open && (
        <div className="multi-dropdown-popover">
          {a_selected.length > 0 && (
            <button
              type="button"
              className="multi-dropdown-clear"
              onClick={() => onChange([])}
            >
              Clear selection
            </button>
          )}
          <div className="multi-dropdown-list">
            {a_options.length === 0 ? (
              <span className="muted-text">No options</span>
            ) : (
              a_options.map((o_option) => (
                <label key={o_option.s_value} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={a_selected.includes(o_option.s_value)}
                    onChange={() => handleToggle(o_option.s_value)}
                  />
                  <span>{o_option.text_label}</span>
                </label>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

