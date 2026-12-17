import { getPaintHex, isLightPaint } from '../../utils/paint';

/**
 * Props for the ColorChipGroup component.
 */
interface ColorChipGroupProps {
  /** Available paint color names. */
  a_colors: string[];
  /** Currently selected paint color names. */
  a_selected: string[];
  /** Callback invoked with updated selection array. */
  onChange: (a_next: string[]) => void;
}

/**
 * Renders paint-colored swatch chips for multi-selecting exterior car colors.
 *
 * @param o_props Component props.
 * @returns Rendered color chip group.
 */
export function ColorChipGroup(o_props: ColorChipGroupProps) {
  const { a_colors, a_selected, onChange } = o_props;

  const handleToggle = (text_color: string): void => {
    const is_present = a_selected.includes(text_color);
    const a_next = is_present
      ? a_selected.filter((text_item) => text_item !== text_color)
      : [...a_selected, text_color];
    onChange(a_next);
  };

  return (
    <div className="color-chip-group">
      {a_colors.map((text_color) => {
        const s_hex = getPaintHex(text_color);
        const is_light = isLightPaint(s_hex);
        const is_active = a_selected.includes(text_color);

        return (
          <button
            key={text_color}
            type="button"
            className={`color-chip ${is_active ? 'is-active' : ''} ${is_light ? 'is-light' : ''}`}
            style={{
              backgroundColor: s_hex,
              color: is_light ? '#22292b' : '#f7f1e3',
            }}
            onClick={() => handleToggle(text_color)}
            aria-pressed={is_active}
          >
            <span className="color-chip-prefix">{is_active ? '▸' : '•'}</span>
            <span>{text_color}</span>
          </button>
        );
      })}
    </div>
  );
}

