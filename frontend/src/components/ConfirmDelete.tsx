import { Modal } from './Modal';

/**
 * Props for the ConfirmDelete dialog component.
 */
interface ConfirmDeleteProps {
  /** Whether the confirmation dialog is open. */
  is_open: boolean;
  /** Description of the item being deleted. */
  text_item_label: string;
  /** Optional error message to display if deletion fails. */
  text_error?: string | null;
  /** Whether a delete request is currently in progress. */
  is_loading?: boolean;
  /** Callback invoked when the user cancels. */
  onCancel: () => void;
  /** Callback invoked when the user confirms deletion. */
  onConfirm: () => void;
}

/**
 * Confirmation modal for destructive delete operations.
 *
 * @param o_props Component props.
 * @returns Rendered confirmation modal.
 */
export function ConfirmDelete(o_props: ConfirmDeleteProps) {
  return (
    <Modal is_open={o_props.is_open} text_title="CONFIRM REMOVAL" onClose={o_props.onCancel}>
      <p className="confirm-text">
        Are you sure you want to remove <strong>{o_props.text_item_label}</strong> from the
        logbook? This action cannot be undone.
      </p>
      {o_props.text_error && <p className="error-banner">{o_props.text_error}</p>}
      <div className="modal-footer">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={o_props.onCancel}
          disabled={o_props.is_loading}
        >
          CANCEL
        </button>
        <button
          type="button"
          className="btn btn-remove"
          onClick={o_props.onConfirm}
          disabled={o_props.is_loading}
        >
          {o_props.is_loading ? 'REMOVING...' : '✕ REMOVE'}
        </button>
      </div>
    </Modal>
  );
}
