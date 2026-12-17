/**
 * Single option item for a CheckboxGroup.
 */
export interface CheckboxOption {
  /** Underlying option value. */
  s_value: string;
  /** Human-readable option label. */
  text_label: string;
}

/**
 * Props for the CheckboxGroup component.
 */
interface CheckboxGroupProps {
  /** Group heading label. */
  text_label: string;
  /** List of selectable options. */
  a_options: CheckboxOption[];
  /** Currently selected values. */
  a_selected: string[];
  /** Callback invoked with the updated list of selected values. */
  onChange: (a_next: string[]) => void;
}

/**
 * Renders a scrollable multi-select checkbox group for live filtering.
 *
 * @param o_props Component props.
 * @returns Rendered checkbox group element.
 */
export function CheckboxGroup(o_props: CheckboxGroupProps) {
  const { text_label, a_options, a_selected, onChange } = o_props;

  const handleToggle = (s_value: string): void => {
    const is_present = a_selected.includes(s_value);
    const a_next = is_present
      ? a_selected.filter((s_item) => s_item !== s_value)
      : [...a_selected, s_value];
    onChange(a_next);
  };

  return (
    <fieldset className="filter-group">
      <legend className="filter-legend">{text_label}</legend>
      <div className="checkbox-list">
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
    </fieldset>
  );
}

