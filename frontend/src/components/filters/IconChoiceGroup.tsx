import type { ReactNode } from 'react';

/**
 * Single icon-choice option item.
 */
export interface IconChoiceOption {
  /** Underlying string value. */
  s_value: string;
  /** Uppercase label rendered below the icon. */
  text_label: string;
  /** Icon element rendered above the label. */
  o_icon: ReactNode;
}

/**
 * Props for the IconChoiceGroup component.
 */
interface IconChoiceGroupProps {
  /** Selectable icon options. */
  a_options: IconChoiceOption[];
  /** Currently selected option values. */
  a_selected: string[];
  /** Callback invoked with updated selection array. */
  onChange: (a_next: string[]) => void;
}

/**
 * Renders a horizontal row of icon + label toggle buttons (used for body size and fuel).
 *
 * @param o_props Component props.
 * @returns Rendered icon choice group.
 */
export function IconChoiceGroup(o_props: IconChoiceGroupProps) {
  const { a_options, a_selected, onChange } = o_props;

  const handleToggle = (s_value: string): void => {
    const is_present = a_selected.includes(s_value);
    const a_next = is_present
      ? a_selected.filter((s_item) => s_item !== s_value)
      : [...a_selected, s_value];
    onChange(a_next);
  };

  return (
    <div className="icon-choice-group">
      {a_options.map((o_option) => {
        const is_active = a_selected.includes(o_option.s_value);
        return (
          <button
            key={o_option.s_value}
            type="button"
            className={`icon-choice-btn ${is_active ? 'is-active' : ''}`}
            onClick={() => handleToggle(o_option.s_value)}
            aria-pressed={is_active}
          >
            <span className="icon-choice-graphic">{o_option.o_icon}</span>
            <span className="icon-choice-label">{o_option.text_label}</span>
          </button>
        );
      })}
    </div>
  );
}

