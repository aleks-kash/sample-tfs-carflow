import type { ReactNode } from 'react';

/**
 * Props for the FilterPanel container.
 */
interface FilterPanelProps {
  /** Primary row of selector groups. */
  children: ReactNode;
  /** Optional secondary row (ranges, search, sort). */
  o_secondary_row?: ReactNode;
  /** Optional active filter chips footer. */
  o_chips_row?: ReactNode;
}

/**
 * Riveted heritage logbook filter panel housing selector groups and active filter chips.
 *
 * @param o_props Component props.
 * @returns Rendered filter panel.
 */
export function FilterPanel(o_props: FilterPanelProps) {
  return (
    <section className="filter-panel riveted" aria-label="Filters and selectors">
      <div className="filter-panel-title">
        <span>FILTERS &amp; SELECTORS</span>
      </div>
      <div className="filter-sections-row">{o_props.children}</div>
      {o_props.o_secondary_row && (
        <div className="filter-secondary-row">{o_props.o_secondary_row}</div>
      )}
      {o_props.o_chips_row}
    </section>
  );
}

/**
 * Props for a titled section inside FilterPanel.
 */
interface FilterSectionProps {
  /** Uppercase section label. */
  text_title: string;
  /** Section controls. */
  children: ReactNode;
}

/**
 * Titled sub-section within a FilterPanel.
 *
 * @param o_props Component props.
 * @returns Rendered filter section.
 */
export function FilterSection(o_props: FilterSectionProps) {
  return (
    <div className="filter-section">
      <div className="filter-section-title">{o_props.text_title}</div>
      <div className="filter-section-body">{o_props.children}</div>
    </div>
  );
}

