import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationFooterProps {
  currentPage: number;
  totalPages: number;
  showingCount: number;
  totalFilteredCount: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (count: number) => void;
}

const PER_PAGE_OPTIONS = [6, 12, 24] as const;

export function PaginationFooter({
  currentPage,
  totalPages,
  showingCount,
  totalFilteredCount,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: PaginationFooterProps) {
  const safeTotalPages = Math.max(1, totalPages);

  // Build compact page list with ellipsis if needed
  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (safeTotalPages <= 5) {
      return Array.from({ length: safeTotalPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis')[] = [1];
    if (currentPage > 3) pages.push('ellipsis');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(safeTotalPages - 1, currentPage + 1);
    for (let p = start; p <= end; p++) {
      pages.push(p);
    }
    if (currentPage < safeTotalPages - 2) pages.push('ellipsis');
    pages.push(safeTotalPages);
    return pages;
  };

  return (
    <footer className="mt-6 pt-4 border-t border-[#D3C6A7] grid grid-cols-1 md:grid-cols-3 items-center gap-4">
      {/* Left Registry Count */}
      <p className="text-[13px] font-bold tracking-[0.06em] text-[#5B5242] uppercase tabular-nums justify-self-center md:justify-self-start">
        PAGE {currentPage} OF {safeTotalPages}{' '}
        <span className="mx-1 text-[#998B70]" aria-hidden="true">
          ·
        </span>{' '}
        SHOWING {showingCount} OF {totalFilteredCount} REGISTERED CARS
      </p>

      {/* Center Tactile Pagination Controls */}
      <nav
        aria-label="Chassis catalog pagination"
        className="flex items-center gap-1.5 justify-self-center"
      >
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="h-8 px-3 rounded-[4px] border border-[#C6B898] bg-[#EFE6D2] hover:bg-[#E6DAC0] disabled:opacity-45 disabled:cursor-not-allowed text-[12.5px] font-bold tracking-[0.06em] text-[#4C4336] uppercase inline-flex items-center gap-1 cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>PREVIOUS</span>
        </button>

        {getPageNumbers().map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-[13px] font-bold text-[#7A6E59]"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              aria-current={entry === currentPage ? 'page' : undefined}
              onClick={() => onPageChange(entry)}
              className={`min-w-8 h-8 px-2 rounded-[4px] border text-[13px] font-extrabold tabular-nums cursor-pointer transition-colors ${
                entry === currentPage
                  ? 'bg-[#D7BE8C] border-[#9F824F] text-[#1E1911] shadow-inner'
                  : 'bg-[#F8F3E5] border-[#C8BA9A] text-[#4A4134] hover:bg-[#EBE1CB]'
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          disabled={currentPage >= safeTotalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="btn-brass h-8 px-3 rounded-[4px] disabled:opacity-45 disabled:cursor-not-allowed text-[12.5px] font-extrabold tracking-[0.06em] text-[#221B11] uppercase inline-flex items-center gap-1 cursor-pointer"
        >
          <span>NEXT</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </nav>

      {/* Right Per-Page Selector (3 Options) */}
      <div
        role="group"
        aria-label="Cars per page"
        className="flex items-center gap-2 justify-self-center md:justify-self-end"
      >
        <span className="text-[12px] font-bold tracking-[0.07em] text-[#5B5242] uppercase whitespace-nowrap">
          PER PAGE:
        </span>
        <div className="inline-flex items-center gap-1">
          {PER_PAGE_OPTIONS.map((count) => {
            const active = itemsPerPage === count;
            return (
              <button
                key={count}
                type="button"
                aria-pressed={active}
                onClick={() => onItemsPerPageChange(count)}
                className={`min-w-8 h-8 px-2.5 rounded-[4px] border text-[13px] font-extrabold tabular-nums cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A5634] ${
                  active
                    ? 'bg-[#1A5634] border-[#134026] text-[#FBF7EC] shadow-sm'
                    : 'bg-[#F8F3E5] border-[#C8BA9A] text-[#4A4134] hover:bg-[#EBE1CB]'
                }`}
              >
                {count}
              </button>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
