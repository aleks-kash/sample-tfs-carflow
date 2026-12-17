import type { CarSize } from '../types';
import { isLightPaint } from '../utils/paint';

/**
 * Props for the CarSilhouette SVG component.
 */
interface CarSilhouetteProps {
  /** Car body size category controlling the silhouette shape. */
  s_size: CarSize;
  /** Fill color hex string. */
  s_fill?: string;
  /** Rendered width in pixels. */
  i_width?: number;
}

/**
 * Renders an inline SVG side-profile car silhouette colored by its paint hex.
 *
 * @param o_props Component props.
 * @returns Rendered SVG element.
 */
export function CarSilhouette(o_props: CarSilhouetteProps) {
  const s_fill = o_props.s_fill ?? '#22292b';
  const i_width = o_props.i_width ?? 170;
  const is_light = isLightPaint(s_fill);
  const s_stroke = is_light ? '#22292b' : 'none';
  const f_stroke_width = is_light ? 1.8 : 0;

  let s_body_path =
    'M18 54 L22 39 L48 35 L72 20 L126 20 L152 35 L179 40 L184 54 Z';
  let s_window_path = 'M58 34 L75 24 L122 24 L142 34 Z';

  if (o_props.s_size === 'small' || o_props.s_size === 'compact') {
    s_body_path = 'M24 54 L28 38 L52 34 L74 22 L122 22 L144 36 L172 41 L176 54 Z';
    s_window_path = 'M60 34 L76 26 L118 26 L136 34 Z';
  } else if (o_props.s_size === 'suv') {
    s_body_path = 'M16 54 L18 36 L34 33 L46 16 L136 16 L154 32 L182 37 L184 54 Z';
    s_window_path = 'M42 32 L51 20 L131 20 L146 32 Z';
  } else if (o_props.s_size === 'truck') {
    s_body_path = 'M14 54 L14 35 L92 35 L96 17 L142 17 L158 33 L184 37 L186 54 Z';
    s_window_path = 'M102 33 L105 21 L138 21 L150 33 Z';
  }

  return (
    <svg
      width={i_width}
      viewBox="0 0 200 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="car-silhouette-svg"
    >
      <path d={s_body_path} fill={s_fill} stroke={s_stroke} strokeWidth={f_stroke_width} />
      <path d={s_window_path} fill="#f7f1e3" fillOpacity={0.85} />
      <circle cx="54" cy="54" r="13" fill="#22292b" />
      <circle cx="54" cy="54" r="6" fill="#f7f1e3" />
      <circle cx="148" cy="54" r="13" fill="#22292b" />
      <circle cx="148" cy="54" r="6" fill="#f7f1e3" />
    </svg>
  );
}

