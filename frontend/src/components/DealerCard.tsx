import type { CSSProperties } from 'react';
import type { Dealer } from '../types';
import { getStripeColors } from '../utils/stripes';

/**
 * Props for the DealerCard component.
 */
interface DealerCardProps {
  /** Dealer entity to display. */
  o_dealer: Dealer;
  /** Callback invoked when the Edit button is clicked. */
  onEdit: (o_dealer: Dealer) => void;
  /** Callback invoked when the Remove button is clicked. */
  onDelete: (o_dealer: Dealer) => void;
}

/**
 * Renders a heritage motorsport riveted logbook card for a single dealer.
 *
 * @param o_props Component props.
 * @returns Rendered dealer card article.
 */
export function DealerCard(o_props: DealerCardProps) {
  const { o_dealer, onEdit, onDelete } = o_props;
  const [s_stripe_a, s_stripe_b, s_stripe_c] = getStripeColors(o_dealer.id);

  const o_stripe_style = {
    '--s-a': s_stripe_a,
    '--s-b': s_stripe_b,
    '--s-c': s_stripe_c,
  } as CSSProperties;

  return (
    <article className="log-card riveted">
      <div className="log-card-head">
        <h3 className="log-card-title">{o_dealer.name.toUpperCase()}</h3>
        <div className="stripe-tricolor card-stripe" style={o_stripe_style} aria-hidden="true" />
      </div>

      <div className="log-card-sub">
        <span>
          {o_dealer.city.toUpperCase()} • {o_dealer.country.toUpperCase()}
        </span>
        <span className="status-tag is-assigned">AUTHORIZED NETWORK</span>
      </div>

      <div className="dealer-metrics-row">
        <div className="dealer-metric">
          <div className="dealer-metric-value">{o_dealer.employees_count}</div>
          <div className="dealer-metric-label">EMPLOYEES</div>
        </div>
        <div className="dealer-metric">
          <div className="dealer-metric-value">{o_dealer.cars_count ?? 0}</div>
          <div className="dealer-metric-label">CARS IN STOCK</div>
        </div>
      </div>

      <div className="dealer-brands-row">
        <span className="spec-key">BRANDS:</span>
        <div className="badge-list">
          {(o_dealer.manufacturers ?? []).length === 0 ? (
            <span className="muted-text">NONE ASSIGNED</span>
          ) : (
            (o_dealer.manufacturers ?? []).map((o_m) => (
              <span key={o_m.id} className="badge-tan">
                {o_m.name}
              </span>
            ))
          )}
        </div>
      </div>

      <div className="spec-row spec-row-footer">
        <div className="spec-cell">
          <span className="chassis-meta">DEALER ID: #{String(o_dealer.id).padStart(3, '0')}</span>
        </div>
        <div className="spec-cell spec-cell-right card-actions">
          <button type="button" className="btn btn-edit" onClick={() => onEdit(o_dealer)}>
            ✎ EDIT
          </button>
          <button type="button" className="btn btn-remove" onClick={() => onDelete(o_dealer)}>
            ✕ REMOVE
          </button>
        </div>
      </div>
    </article>
  );
}

