import type { CSSProperties } from 'react';
import type { Car } from '../types';
import { getPaintHex, isLightPaint } from '../utils/paint';
import { getStripeColors } from '../utils/stripes';
import { CarSilhouette } from './CarSilhouette';

/**
 * Props for the CarCard component.
 */
interface CarCardProps {
  /** Car entity to display. */
  o_car: Car;
  /** Callback invoked when the Edit button is clicked. */
  onEdit: (o_car: Car) => void;
  /** Callback invoked when the Remove button is clicked. */
  onDelete: (o_car: Car) => void;
}

/**
 * Renders a heritage motorsport riveted logbook card for a single car.
 *
 * @param o_props Component props.
 * @returns Rendered car card article.
 */
export function CarCard(o_props: CarCardProps) {
  const { o_car, onEdit, onDelete } = o_props;
  const s_padded_id = String(o_car.id).padStart(3, '0');
  const text_manufacturer = o_car.manufacturer?.name ?? `MFR #${o_car.manufacturer_id}`;
  const text_country = o_car.manufacturer?.country ?? 'GLOBAL';
  const s_paint_hex = getPaintHex(o_car.color);
  const is_light = isLightPaint(s_paint_hex);
  const [s_stripe_a, s_stripe_b, s_stripe_c] = getStripeColors(o_car.manufacturer_id);

  const o_stripe_style = {
    '--s-a': s_stripe_a,
    '--s-b': s_stripe_b,
    '--s-c': s_stripe_c,
  } as CSSProperties;

  return (
    <article className="log-card riveted">
      <div className="log-card-head">
        <h3 className="log-card-title">
          CHASSIS #{s_padded_id}: {text_manufacturer.toUpperCase()} {o_car.model.toUpperCase()}
        </h3>
        <div className="stripe-tricolor card-stripe" style={o_stripe_style} aria-hidden="true" />
      </div>

      <div className="log-card-sub">
        <span>
          {text_manufacturer.toUpperCase()} • {text_country.toUpperCase()}
        </span>
        <span className={`status-tag ${o_car.dealer_id ? 'is-assigned' : 'is-unassigned'}`}>
          {o_car.dealer_id ? 'IN STOCK • ASSIGNED' : 'UNASSIGNED'}
        </span>
      </div>

      <div className="log-card-visual">
        <CarSilhouette s_size={o_car.size} s_fill={s_paint_hex} i_width={190} />
      </div>

      <div className="log-card-specs">
        <div className="spec-row">
          <div className="spec-cell">
            <span className="spec-key">SIZE:</span>
            <span className="badge-tan">{o_car.size}</span>
          </div>
          <div className="spec-cell spec-cell-right">
            <span className="spec-key">PAINT:</span>
            <span className="spec-val">{o_car.color}</span>
            <span
              className={`paint-dot ${is_light ? 'is-light' : ''}`}
              style={{ backgroundColor: s_paint_hex }}
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="spec-row">
          <div className="spec-cell">
            <span className="spec-key">FUEL:</span>
            <span className="badge-teal">{o_car.fuel}</span>
          </div>
          <div className="spec-cell spec-cell-right">
            <span className="spec-val-muted">
              {o_car.dealer
                ? `${o_car.dealer.name.toUpperCase()} • ${o_car.dealer.city.toUpperCase()}`
                : 'CENTRAL DEPOT • UNASSIGNED'}
            </span>
          </div>
        </div>

        <div className="spec-row spec-row-footer">
          <div className="spec-cell">
            <span className="chassis-meta">
              YEAR {o_car.year} • ${o_car.price}
            </span>
          </div>
          <div className="spec-cell spec-cell-right card-actions">
            <button type="button" className="btn btn-edit" onClick={() => onEdit(o_car)}>
              ✎ EDIT
            </button>
            <button type="button" className="btn btn-remove" onClick={() => onDelete(o_car)}>
              ✕ REMOVE
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

