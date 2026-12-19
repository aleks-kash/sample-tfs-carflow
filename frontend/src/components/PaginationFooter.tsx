import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Props for the PaginationFooter component.
 */
interface PaginationFooterProps {
  /** Current 1-based page number. */
  currentPage: number;
  /** Total number of available pages. */
  totalPages: number;
  /** Number of items currently displayed on this page. */
  showingCount: number;
  /** Total number of matching records across all pages. */
  totalFilteredCount: number;
  /** Current items-per-page setting. */
  itemsPerPage: number;
  /** Callback invoked when the user selects another page. */
  onPageChange: (i_page: number) => void;
  /** Callback invoked when the user changes the page size. */
  onItemsPerPageChange: (i_count: number) => void;
}

/**
 * Allowed page-size choices rendered in the footer selector.
 */
const A_PER_PAGE_OPTIONS = [6, 12, 24] as const;

/**
 * Renders the catalog pagination footer with page numbers and per-page selector.
 *
 * @param o_props Component props.
 * @returns Rendered footer element.
 */
export function PaginationFooter(o_props: PaginationFooterProps) {
  const {
    currentPage: i_current_page,
    totalPages: i_total_pages,
    showingCount: i_showing_count,
    totalFilteredCount: i_total_filtered,
    itemsPerPage: i_items_per_page,
    onPageChange,
    onItemsPerPageChange,
  } = o_props;

  const i_safe_total_pages = Math.max(1, i_total_pages);

  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (i_safe_total_pages <= 5) {
      return Array.from({ length: i_safe_total_pages }, (_, i_idx) => i_idx + 1);
    }
    const a_pages: (number | 'ellipsis')[] = [1];
    if (i_current_page > 3) a_pages.push('ellipsis');
    const i_start = Math.max(2, i_current_page - 1);
    const i_end = Math.min(i_safe_total_pages - 1, i_current_page + 1);
    for (let i_page = i_start; i_page <= i_end; i_page++) {
      a_pages.push(i_page);
    }
    if (i_current_page < i_safe_total_pages - 2) a_pages.push('ellipsis');
    a_pages.push(i_safe_total_pages);
    return a_pages;
  };

  return (
    <footer className="mt-6 pt-4 border-t border-[#D3C6A7] grid grid-cols-1 md:grid-cols-3 items-center gap-4">
      <p className="text-[13px] font-bold tracking-[0.06em] text-[#5B5242] uppercase tabular-nums justify-self-center md:justify-self-start">
        PAGE {i_current_page} OF {i_safe_total_pages}{' '}
        <span className="mx-1 text-[#998B70]" aria-hidden="true">
          ·
        </span>{' '}
        SHOWING {i_showing_count} OF {i_total_filtered} REGISTERED CARS
      </p>

      <nav
        aria-label="Chassis catalog pagination"
        className="flex items-center gap-1.5 justify-self-center"
      >
        <button
          type="button"
          disabled={i_current_page <= 1}
          onClick={() => onPageChange(i_current_page - 1)}
          className="h-8 px-3 rounded-[4px] border border-[#C6B898] bg-[#EFE6D2] hover:bg-[#E6DAC0] disabled:opacity-45 disabled:cursor-not-allowed text-[12.5px] font-bold tracking-[0.06em] text-[#4C4336] uppercase inline-flex items-center gap-1 cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>PREVIOUS</span>
        </button>

        {getPageNumbers().map((x_entry, i_idx) =>
          x_entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${i_idx}`}
              className="px-1.5 text-[13px] font-bold text-[#7A6E59]"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={x_entry}
              type="button"
              aria-current={x_entry === i_current_page ? 'page' : undefined}
              onClick={() => onPageChange(x_entry)}
              className={`min-w-8 h-8 px-2 rounded-[4px] border text-[13px] font-extrabold tabular-nums cursor-pointer transition-colors ${
                x_entry === i_current_page
                  ? 'bg-[#D7BE8C] border-[#9F824F] text-[#1E1911] shadow-inner'
                  : 'bg-[#F8F3E5] border-[#C8BA9A] text-[#4A4134] hover:bg-[#EBE1CB]'
              }`}
            >
              {x_entry}
            </button>
          ),
        )}

        <button
          type="button"
          disabled={i_current_page >= i_safe_total_pages}
          onClick={() => onPageChange(i_current_page + 1)}
          className="btn-brass h-8 px-3 rounded-[4px] disabled:opacity-45 disabled:cursor-not-allowed text-[12.5px] font-extrabold tracking-[0.06em] text-[#221B11] uppercase inline-flex items-center gap-1 cursor-pointer"
        >
          <span>NEXT</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </nav>

      <div
        role="group"
        aria-label="Cars per page"
        className="flex items-center gap-2 justify-self-center md:justify-self-end"
      >
        <span className="text-[12px] font-bold tracking-[0.07em] text-[#5B5242] uppercase whitespace-nowrap">
          PER PAGE:
        </span>
        <div className="inline-flex items-center gap-1">
          {A_PER_PAGE_OPTIONS.map((i_count) => {
            const is_active = i_items_per_page === i_count;
            return (
              <button
                key={i_count}
                type="button"
                aria-pressed={is_active}
                onClick={() => onItemsPerPageChange(i_count)}
                className={`min-w-8 h-8 px-2.5 rounded-[4px] border text-[13px] font-extrabold tabular-nums cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634] ${
                  is_active
                    ? 'bg-[#1A5634] border-[#134026] text-[#FBF7EC] shadow-sm'
                    : 'bg-[#F8F3E5] border-[#C8BA9A] text-[#4A4134] hover:bg-[#EBE1CB]'
                }`}
              >
                {i_count}
              </button>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
