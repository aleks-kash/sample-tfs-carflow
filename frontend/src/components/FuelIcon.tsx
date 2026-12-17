import type { CarFuel } from '../types';

/**
 * Props for the FuelIcon SVG component.
 */
interface FuelIconProps {
  /** Fuel type category. */
  s_fuel: CarFuel;
}

/**
 * Renders a small inline SVG icon representing a fuel propulsion type.
 *
 * @param o_props Component props.
 * @returns Rendered SVG icon.
 */
export function FuelIcon(o_props: FuelIconProps) {
  if (o_props.s_fuel === 'electric') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
      </svg>
    );
  }

  if (o_props.s_fuel === 'diesel') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0013 0C18.5 10 12 2.5 12 2.5z" />
      </svg>
    );
  }

  if (o_props.s_fuel === 'hybrid') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17 3C11 3 6 8 6 14c0 2.5 1 4.8 2.6 6.4L14 15l-2-2 6-5c.6 1.5 1 3.2 1 5 0 4.4-3.6 8-8 8 6.6 0 11-5.4 11-12 0-2.4-.7-4.5-2-6h-3z" />
      </svg>
    );
  }

  if (o_props.s_fuel === 'lpg') {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2c1 4 5 6.2 5 10.5a5 5 0 01-10 0C7 9.6 8.8 7.5 10 6c-.2 1.8.8 3 2 3.5-1-2.5-.8-5 0-7.5z" />
      </svg>
    );
  }

  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M5 4a2 2 0 012-2h7a2 2 0 012 2v16h1v2H4v-2h1V4zm2 2v5h7V6H7zm11.5 1l2.5 2.5V16a2 2 0 01-2 2h-1v-2h1v-5.5l-1.5-1.5V12h-1V7h2z" />
    </svg>
  );
}

