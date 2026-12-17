import type { CSSProperties, ReactNode } from 'react';

/**
 * Props for the Modal component.
 */
interface ModalProps {
  /** Whether the modal is currently visible. */
  is_open: boolean;
  /** Modal header title. */
  text_title: string;
  /** Callback invoked when the modal should close. */
  onClose: () => void;
  /** Modal body content. */
  children: ReactNode;
}

/**
 * Accessible riveted paper modal dialog with tricolor racing stripe header.
 *
 * @param o_props Component props.
 * @returns Modal markup when open, otherwise null.
 */
export function Modal(o_props: ModalProps) {
  if (!o_props.is_open) {
    return null;
  }

  const o_stripe_style = {
    '--s-a': '#e0612a',
    '--s-b': '#f7f1e3',
    '--s-c': '#1d3557',
  } as CSSProperties;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={o_props.text_title}>
      <div className="modal-card riveted">
        <div className="modal-header">
          <h2>{o_props.text_title}</h2>
          <button type="button" className="btn-close" onClick={o_props.onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="stripe-tricolor modal-stripe" style={o_stripe_style} aria-hidden="true" />
        <div className="modal-body">{o_props.children}</div>
      </div>
    </div>
  );
}
