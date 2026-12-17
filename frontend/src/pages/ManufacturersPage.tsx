import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ApiError } from '../api/client';
import {
  createManufacturer,
  deleteManufacturer,
  fetchManufacturers,
  updateManufacturer,
} from '../api/manufacturers';
import { ConfirmDelete } from '../components/ConfirmDelete';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import type { Manufacturer, PaginationMeta } from '../types';
import { getStripeColors } from '../utils/stripes';

/**
 * Form state for creating or editing a manufacturer.
 */
interface ManufacturerFormState {
  /** Manufacturer name. */
  text_name: string;
  /** Country of origin. */
  text_country: string;
}

/**
 * Manufacturers management page styled as a riveted heritage logbook table.
 *
 * @returns Rendered Manufacturers page.
 */
export function ManufacturersPage() {
  const [a_manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [o_pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [i_page, setPage] = useState<number>(1);
  const [i_reload_tick, setReloadTick] = useState<number>(0);
  const [is_loading, setLoading] = useState<boolean>(false);
  const [text_error, setError] = useState<string | null>(null);

  const [is_modal_open, setModalOpen] = useState<boolean>(false);
  const [o_editing, setEditing] = useState<Manufacturer | null>(null);
  const [o_form, setForm] = useState<ManufacturerFormState>({
    text_name: '',
    text_country: '',
  });
  const [o_form_errors, setFormErrors] = useState<Record<string, string[]>>({});
  const [text_form_error, setFormError] = useState<string | null>(null);
  const [is_submitting, setSubmitting] = useState<boolean>(false);

  const [o_deleting, setDeleting] = useState<Manufacturer | null>(null);
  const [text_delete_error, setDeleteError] = useState<string | null>(null);
  const [is_deleting, setIsDeleting] = useState<boolean>(false);

  useEffect(() => {
    const o_controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchManufacturers(i_page, 15, o_controller.signal)
      .then((o_response) => {
        setManufacturers(o_response.data);
        setPagination(o_response.meta);
      })
      .catch((e_err: unknown) => {
        if ((e_err as Error).name !== 'AbortError') {
          setError(e_err instanceof Error ? e_err.message : 'Failed to load manufacturers.');
        }
      })
      .finally(() => {
        if (!o_controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => o_controller.abort();
  }, [i_page, i_reload_tick]);

  const openCreateModal = (): void => {
    setEditing(null);
    setForm({ text_name: '', text_country: '' });
    setFormErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (o_manufacturer: Manufacturer): void => {
    setEditing(o_manufacturer);
    setForm({ text_name: o_manufacturer.name, text_country: o_manufacturer.country });
    setFormErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const handleFormSubmit = async (o_event: React.FormEvent): Promise<void> => {
    o_event.preventDefault();
    setSubmitting(true);
    setFormErrors({});
    setFormError(null);

    try {
      const o_payload = {
        name: o_form.text_name.trim(),
        country: o_form.text_country.trim(),
      };
      if (o_editing) {
        await updateManufacturer(o_editing.id, o_payload);
      } else {
        await createManufacturer(o_payload);
      }
      setModalOpen(false);
      setReloadTick((i_prev) => i_prev + 1);
    } catch (e_err: unknown) {
      if (e_err instanceof ApiError) {
        setFormError(e_err.message);
        setFormErrors(e_err.o_field_errors);
      } else {
        setFormError('Failed to save manufacturer.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!o_deleting) {
      return;
    }
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteManufacturer(o_deleting.id);
      setDeleting(null);
      setReloadTick((i_prev) => i_prev + 1);
    } catch (e_err: unknown) {
      setDeleteError(e_err instanceof Error ? e_err.message : 'Failed to delete manufacturer.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1>MANUFACTURERS</h1>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + ADD MANUFACTURER
        </button>
      </div>

      {text_error && <p className="error-banner">{text_error}</p>}

      <section className="logbook-table-panel riveted">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>MANUFACTURER</th>
                <th>COUNTRY</th>
                <th>DEALERS</th>
                <th>CARS IN FLEET</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {is_loading ? (
                <tr>
                  <td colSpan={5} className="table-empty">
                    Loading manufacturers...
                  </td>
                </tr>
              ) : a_manufacturers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-empty">
                    No manufacturers registered.
                  </td>
                </tr>
              ) : (
                a_manufacturers.map((o_manufacturer) => {
                  const [s_a, s_b, s_c] = getStripeColors(o_manufacturer.id);
                  const o_stripe_style = {
                    '--s-a': s_a,
                    '--s-b': s_b,
                    '--s-c': s_c,
                  } as CSSProperties;

                  return (
                    <tr key={o_manufacturer.id}>
                      <td>
                        <div className="mfr-name-cell">
                          <span
                            className="stripe-tricolor table-stripe"
                            style={o_stripe_style}
                            aria-hidden="true"
                          />
                          <span>{o_manufacturer.name.toUpperCase()}</span>
                        </div>
                      </td>
                      <td>{o_manufacturer.country.toUpperCase()}</td>
                      <td>
                        <span className="badge-tan">{o_manufacturer.dealers_count ?? 0}</span>
                      </td>
                      <td>
                        <span className="badge-teal">{o_manufacturer.cars_count ?? 0}</span>
                      </td>
                      <td className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-edit"
                          onClick={() => openEditModal(o_manufacturer)}
                        >
                          ✎ EDIT
                        </button>
                        <button
                          type="button"
                          className="btn btn-remove"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(o_manufacturer);
                          }}
                        >
                          ✕ REMOVE
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Pagination
        o_meta={o_pagination}
        i_shown={a_manufacturers.length}
        text_entity_label="REGISTERED MANUFACTURERS"
        onPageChange={(i_next) => setPage(i_next)}
      />

      <Modal
        is_open={is_modal_open}
        text_title={o_editing ? 'EDIT MANUFACTURER' : 'ADD MANUFACTURER'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleFormSubmit} className="form-grid">
          {text_form_error && <p className="error-banner">{text_form_error}</p>}

          <div className="form-field">
            <label htmlFor="manufacturer-name">MANUFACTURER NAME</label>
            <input
              id="manufacturer-name"
              type="text"
              required
              value={o_form.text_name}
              onChange={(o_e) => setForm((o_prev) => ({ ...o_prev, text_name: o_e.target.value }))}
            />
            {o_form_errors.name && <span className="field-error">{o_form_errors.name[0]}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="manufacturer-country">COUNTRY OF ORIGIN</label>
            <input
              id="manufacturer-country"
              type="text"
              required
              value={o_form.text_country}
              onChange={(o_e) =>
                setForm((o_prev) => ({ ...o_prev, text_country: o_e.target.value }))
              }
            />
            {o_form_errors.country && (
              <span className="field-error">{o_form_errors.country[0]}</span>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
              disabled={is_submitting}
            >
              CANCEL
            </button>
            <button type="submit" className="btn btn-primary" disabled={is_submitting}>
              {is_submitting ? 'SAVING...' : 'SAVE RECORD'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDelete
        is_open={o_deleting !== null}
        text_item_label={o_deleting ? o_deleting.name : ''}
        text_error={text_delete_error}
        is_loading={is_deleting}
        onCancel={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
