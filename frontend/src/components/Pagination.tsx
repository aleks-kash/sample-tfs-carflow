import type { PaginationMeta } from '../types';

/**
 * Props for the Pagination component.
 */
interface PaginationProps {
  /** Pagination metadata from the API response. */
  o_meta: PaginationMeta | null;
  /** Number of items currently shown on the page. */
  i_shown?: number;
  /** Entity label for the summary text (e.g. "REGISTERED CARS"). */
  text_entity_label?: string;
  /** Callback invoked when the user selects another page. */
  onPageChange: (i_page: number) => void;
}

/**
 * Builds the sequence of page numbers and ellipsis tokens to render.
 *
 * @param i_current Current 1-based page number.
 * @param i_last Last 1-based page number.
 * @returns Array of page numbers or 'ellipsis' markers.
 */
function buildPageTokens(i_current: number, i_last: number): Array<number | 'ellipsis'> {
  if (i_last <= 7) {
    return Array.from({ length: i_last }, (_, i_idx) => i_idx + 1);
  }

  const a_pages = new Set<number>([1, i_last, i_current]);
  if (i_current > 1) {
    a_pages.add(i_current - 1);
  }
  if (i_current < i_last) {
    a_pages.add(i_current + 1);
  }

  const a_sorted = Array.from(a_pages).sort((i_a, i_b) => i_a - i_b);
  const a_tokens: Array<number | 'ellipsis'> = [];

  for (let i_idx = 0; i_idx < a_sorted.length; i_idx++) {
    const i_page_num = a_sorted[i_idx];
    if (i_idx > 0 && i_page_num - a_sorted[i_idx - 1] > 1) {
      a_tokens.push('ellipsis');
    }
    a_tokens.push(i_page_num);
  }

  return a_tokens;
}

/**
 * Renders the heritage logbook footer bar with numbered pagination and audit stamp.
 *
 * @param o_props Component props.
 * @returns Pagination footer or null when metadata is unavailable.
 */
export function Pagination(o_props: PaginationProps) {
  const { o_meta, i_shown, text_entity_label = 'REGISTERED RECORDS', onPageChange } = o_props;

  if (!o_meta || o_meta.total === 0) {
    return null;
  }

  const a_tokens = buildPageTokens(o_meta.current_page, o_meta.last_page);

  return (
    <footer className="pagination-footer">
      <div className="pagination-summary">
        PAGE {o_meta.current_page} OF {o_meta.last_page}
        {i_shown !== undefined ? ` • SHOWING ${i_shown} OF ${o_meta.total} ${text_entity_label}` : ` • ${o_meta.total} ${text_entity_label}`}
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          disabled={o_meta.current_page <= 1}
          onClick={() => onPageChange(o_meta.current_page - 1)}
        >
          ‹ PREVIOUS
        </button>

        {a_tokens.map((x_token, i_idx) =>
          x_token === 'ellipsis' ? (
            <span key={`ellipsis-${i_idx}`} className="page-ellipsis">
              …
            </span>
          ) : (
            <button
              key={x_token}
              type="button"
              className={`page-num-btn ${x_token === o_meta.current_page ? 'is-current' : ''}`}
              onClick={() => onPageChange(x_token)}
            >
              {x_token}
            </button>
          ),
        )}

        <button
          type="button"
          className="page-btn page-btn-next"
          disabled={o_meta.current_page >= o_meta.last_page}
          onClick={() => onPageChange(o_meta.current_page + 1)}
        >
          NEXT ›
        </button>
      </div>

      <div className="audit-stamp">LOGBOOK AUDITED • AUTONEXUS</div>
    </footer>
  );
}
