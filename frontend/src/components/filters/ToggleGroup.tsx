/**
 * Single toggle option item.
 */
export interface ToggleOption {
  /** Underlying string value. */
  s_value: string;
  /** Display label rendered under the switch. */
  text_label: string;
}

/**
 * Props for the ToggleGroup component.
 */
interface ToggleGroupProps {
  /** Available toggle options. */
  a_options: ToggleOption[];
  /** Currently selected option values. */
  a_selected: string[];
  /** Callback invoked with the updated selection array. */
  onChange: (a_next: string[]) => void;
}

/**
 * Renders motorsport pill toggle switches with an "ALL" reset toggle first.
 *
 * @param o_props Component props.
 * @returns Rendered toggle group.
 */
export function ToggleGroup(o_props: ToggleGroupProps) {
  const { a_options, a_selected, onChange } = o_props;
  const is_all_active = a_selected.length === 0;

  const handleToggle = (s_value: string): void => {
    const is_present = a_selected.includes(s_value);
    const a_next = is_present
      ? a_selected.filter((s_item) => s_item !== s_value)
      : [...a_selected, s_value];
    onChange(a_next);
  };

  return (
    <div className="toggle-group">
      <button
        type="button"
        className={`toggle-item ${is_all_active ? 'is-on' : ''}`}
        onClick={() => onChange([])}
        aria-pressed={is_all_active}
      >
        <span className="toggle-track">
          <span className="toggle-knob" />
        </span>
        <span className="toggle-label">ALL</span>
      </button>

      {a_options.map((o_option) => {
        const is_on = a_selected.includes(o_option.s_value);
        return (
          <button
            key={o_option.s_value}
            type="button"
            className={`toggle-item ${is_on ? 'is-on' : ''}`}
            onClick={() => handleToggle(o_option.s_value)}
            aria-pressed={is_on}
          >
            <span className="toggle-track">
              <span className="toggle-knob" />
            </span>
            <span className="toggle-label">{o_option.text_label}</span>
          </button>
        );
      })}
    </div>
  );
}

