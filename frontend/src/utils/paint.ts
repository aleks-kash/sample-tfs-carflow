/**
 * Maps common paint color names to heritage motorsport hex values.
 */
const o_paint_map: Record<string, string> = {
  black: '#1d1d1f',
  white: '#f4f1ea',
  silver: '#a9adb1',
  gray: '#6d7378',
  grey: '#6d7378',
  blue: '#1f3f7a',
  red: '#b3261e',
  green: '#1f5e3b',
  yellow: '#d9a400',
  orange: '#e0612a',
  brown: '#6b4a2b',
  beige: '#d8c7a1',
};

/**
 * Resolves a paint color name to a CSS hex color.
 *
 * @param text_color Human-readable paint color name.
 * @returns Hex color string.
 */
export function getPaintHex(text_color: string): string {
  const s_key = text_color.trim().toLowerCase();
  return o_paint_map[s_key] ?? '#6d7378';
}

/**
 * Determines whether a hex color is light enough to require dark text or an outline.
 *
 * @param s_hex Hex color string (e.g. '#f4f1ea').
 * @returns True if the color has high luminance.
 */
export function isLightPaint(s_hex: string): boolean {
  const s_clean = s_hex.replace('#', '');
  if (s_clean.length !== 6) {
    return false;
  }

  const i_red = Number.parseInt(s_clean.slice(0, 2), 16);
  const i_green = Number.parseInt(s_clean.slice(2, 4), 16);
  const i_blue = Number.parseInt(s_clean.slice(4, 6), 16);
  const f_luminance = (0.299 * i_red + 0.587 * i_green + 0.114 * i_blue) / 255;

  return f_luminance > 0.65;
}

