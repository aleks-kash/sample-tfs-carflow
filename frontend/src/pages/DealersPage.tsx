import { useEffect, useMemo, useState } from 'react';
import { ApiError } from '../api/client';
import { createDealer, deleteDealer, fetchDealers, updateDealer } from '../api/dealers';
import type { DealerPayload } from '../api/dealers';
import { fetchFilterMeta } from '../api/meta';
import { CheckboxGroup } from '../components/CheckboxGroup';
import { ConfirmDelete } from '../components/ConfirmDelete';
import { DealerCard } from '../components/DealerCard';
import { ActiveFilterChips } from '../components/filters/ActiveFilterChips';
import type { ActiveFilterChip } from '../components/filters/ActiveFilterChips';
import { FilterPanel, FilterSection } from '../components/filters/FilterPanel';
import { MultiSelectDropdown } from '../components/filters/MultiSelectDropdown';
import { ToggleGroup } from '../components/filters/ToggleGroup';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { useDebouncedParam, useUrlFilters } from '../hooks/useUrlFilters';
import type { Dealer, FilterMeta, PaginationMeta } from '../types';

/**
 * Form state for creating or editing a dealer.
 */
interface DealerFormState {
  /** Dealership name. */
  text_name: string;
  /** Dealership city. */
  text_city: string;
  /** Dealership country. */
  text_country: string;
  /** Number of employees string. */
  s_employees_count: string;
  /** Selected manufacturer IDs as strings. */
  a_manufacturer_ids: string[];
}

/**
 * Dealer Network page styled as a heritage motorsport logbook with live filtering and CRUD.
 *
 * @returns Rendered Dealers page.
 */
export function DealersPage() {
  const o_url = useUrlFilters();

  const [o_meta_options, setMetaOptions] = useState<FilterMeta | null>(null);
  const [a_dealers, setDealers] = useState<Dealer[]>([]);
  const [o_pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [is_loading, setLoading] = useState<boolean>(false);
  const [text_error, setError] = useState<string | null>(null);
  const [i_reload_tick, setReloadTick] = useState<number>(0);

  const [text_search_input, setSearchInput] = useDebouncedParam('search');
  const [s_emp_min_input, setEmpMinInput] = useDebouncedParam('employees_min');
  const [s_emp_max_input, setEmpMaxInput] = useDebouncedParam('employees_max');
  const [s_cars_min_input, setCarsMinInput] = useDebouncedParam('cars_min');
  const [s_cars_max_input, setCarsMaxInput] = useDebouncedParam('cars_max');

  const [is_modal_open, setModalOpen] = useState<boolean>(false);
  const [o_editing_dealer, setEditingDealer] = useState<Dealer | null>(null);
  const [o_form, setForm] = useState<DealerFormState>({
    text_name: '',
    text_city: '',
    text_country: '',
    s_employees_count: '10',
    a_manufacturer_ids: [],
  });
  const [o_form_errors, setFormErrors] = useState<Record<string, string[]>>({});
  const [text_form_error, setFormError] = useState<string | null>(null);
  const [is_submitting, setSubmitting] = useState<boolean>(false);

  const [o_deleting_dealer, setDeletingDealer] = useState<Dealer | null>(null);
  const [text_delete_error, setDeleteError] = useState<string | null>(null);
  const [is_deleting, setDeleting] = useState<boolean>(false);

  const a_countries = o_url.getArray('countries');
  const a_cities = o_url.getArray('cities');
  const a_manufacturer_ids = o_url.getArray('manufacturer_ids');
  const s_sort = o_url.getScalar('sort', '-id');
  const i_page = Math.max(1, Number(o_url.getScalar('page', '1')) || 1);

  useEffect(() => {
    const o_controller = new AbortController();
    fetchFilterMeta(o_controller.signal)
      .then((o_data) => setMetaOptions(o_data))
      .catch((e_err: unknown) => {
        if ((e_err as Error).name !== 'AbortError') {
          setError('Failed to load filter options.');
        }
      });

    return () => o_controller.abort();
  }, [i_reload_tick]);

  useEffect(() => {
    const o_controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchDealers(
      {
        countries: a_countries,
        cities: a_cities,
        manufacturer_ids: a_manufacturer_ids.map(Number),
        employees_min: o_url.getScalar('employees_min') || undefined,
        employees_max: o_url.getScalar('employees_max') || undefined,
        cars_min: o_url.getScalar('cars_min') || undefined,
        cars_max: o_url.getScalar('cars_max') || undefined,
        search: o_url.getScalar('search') || undefined,
        sort: s_sort,
        page: i_page,
        per_page: 12,
      },
      o_controller.signal,
    )
      .then((o_response) => {
        setDealers(o_response.data);
        setPagination(o_response.meta);
      })
      .catch((e_err: unknown) => {
        if ((e_err as Error).name !== 'AbortError') {
          setError(e_err instanceof Error ? e_err.message : 'Failed to load dealers.');
        }
      })
      .finally(() => {
        if (!o_controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => o_controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o_url.s_params_key, i_reload_tick]);

  const a_active_chips = useMemo<ActiveFilterChip[]>(() => {
    const a_list: ActiveFilterChip[] = [];

    for (const s_id of a_manufacturer_ids) {
      const o_found = o_meta_options?.manufacturers.find((o_m) => String(o_m.id) === s_id);
      a_list.push({
        s_key: `mfr-${s_id}`,
        text_label: `MANUFACTURER: ${(o_found?.name ?? `#${s_id}`).toUpperCase()}`,
        onRemove: () => o_url.removeValue('manufacturer_ids', s_id),
      });
    }

    for (const text_country of a_countries) {
      a_list.push({
        s_key: `country-${text_country}`,
        text_label: `COUNTRY: ${text_country.toUpperCase()}`,
        onRemove: () => o_url.removeValue('countries', text_country),
      });
    }

    for (const text_city of a_cities) {
      a_list.push({
        s_key: `city-${text_city}`,
        text_label: `CITY: ${text_city.toUpperCase()}`,
        onRemove: () => o_url.removeValue('cities', text_city),
      });
    }

    const text_search = o_url.getScalar('search');
    if (text_search) {
      a_list.push({
        s_key: 'search',
        text_label: `SEARCH: ${text_search.toUpperCase()}`,
        onRemove: () => o_url.removeValue('search'),
      });
    }

    const s_emp_min = o_url.getScalar('employees_min');
    const s_emp_max = o_url.getScalar('employees_max');
    if (s_emp_min || s_emp_max) {
      a_list.push({
        s_key: 'employees',
        text_label: `EMPLOYEES: ${s_emp_min || '0'}–${s_emp_max || 'MAX'}`,
        onRemove: () => {
          o_url.removeValue('employees_min');
          o_url.removeValue('employees_max');
        },
      });
    }

    const s_cars_min = o_url.getScalar('cars_min');
    const s_cars_max = o_url.getScalar('cars_max');
    if (s_cars_min || s_cars_max) {
      a_list.push({
        s_key: 'cars',
        text_label: `CARS: ${s_cars_min || '0'}–${s_cars_max || 'MAX'}`,
        onRemove: () => {
          o_url.removeValue('cars_min');
          o_url.removeValue('cars_max');
        },
      });
    }

    return a_list;
  }, [a_manufacturer_ids, a_countries, a_cities, o_meta_options, o_url]);

  const openCreateModal = (): void => {
    setEditingDealer(null);
    setForm({
      text_name: '',
      text_city: '',
      text_country: '',
      s_employees_count: '10',
      a_manufacturer_ids: [],
    });
    setFormErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (o_dealer: Dealer): void => {
    setEditingDealer(o_dealer);
    setForm({
      text_name: o_dealer.name,
      text_city: o_dealer.city,
      text_country: o_dealer.country,
      s_employees_count: String(o_dealer.employees_count),
      a_manufacturer_ids: (o_dealer.manufacturers ?? []).map((o_m) => String(o_m.id)),
    });
    setFormErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const handleFormSubmit = async (o_event: React.FormEvent): Promise<void> => {
    o_event.preventDefault();
    setSubmitting(true);
    setFormErrors({});
    setFormError(null);

    const o_payload: DealerPayload = {
      name: o_form.text_name.trim(),
      city: o_form.text_city.trim(),
      country: o_form.text_country.trim(),
      employees_count: Number(o_form.s_employees_count),
      manufacturer_ids: o_form.a_manufacturer_ids.map(Number),
    };

    try {
      if (o_editing_dealer) {
        await updateDealer(o_editing_dealer.id, o_payload);
      } else {
        await createDealer(o_payload);
      }
      setModalOpen(false);
      setReloadTick((i_prev) => i_prev + 1);
    } catch (e_err: unknown) {
      if (e_err instanceof ApiError) {
        setFormError(e_err.message);
        setFormErrors(e_err.o_field_errors);
      } else {
        setFormError('Failed to save dealer.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!o_deleting_dealer) {
      return;
    }
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteDealer(o_deleting_dealer.id);
      setDeletingDealer(null);
      setReloadTick((i_prev) => i_prev + 1);
    } catch (e_err: unknown) {
      setDeleteError(e_err instanceof Error ? e_err.message : 'Failed to delete dealer.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1>DEALER NETWORK</h1>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + ADD DEALER
        </button>
      </div>

      <FilterPanel
        o_secondary_row={
          <>
            <div className="compact-field">
              <label htmlFor="dealer-search">DEALER NAME</label>
              <input
                id="dealer-search"
                type="text"
                value={text_search_input}
                placeholder="e.g. Munich"
                onChange={(o_e) => setSearchInput(o_e.target.value)}
              />
            </div>

            <div className="compact-field">
              <label>EMPLOYEES</label>
              <div className="compact-range">
                <input
                  type="number"
                  placeholder="Min"
                  value={s_emp_min_input}
                  onChange={(o_e) => setEmpMinInput(o_e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={s_emp_max_input}
                  onChange={(o_e) => setEmpMaxInput(o_e.target.value)}
                />
              </div>
            </div>

            <div className="compact-field">
              <label>CARS IN STOCK</label>
              <div className="compact-range">
                <input
                  type="number"
                  placeholder="Min"
                  value={s_cars_min_input}
                  onChange={(o_e) => setCarsMinInput(o_e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={s_cars_max_input}
                  onChange={(o_e) => setCarsMaxInput(o_e.target.value)}
                />
              </div>
            </div>

            <div className="compact-field">
              <label htmlFor="dealer-sort">SORT BY</label>
              <select
                id="dealer-sort"
                value={s_sort}
                onChange={(o_e) => o_url.setScalar('sort', o_e.target.value)}
              >
                <option value="-id">Newest added</option>
                <option value="name">Name: A–Z</option>
                <option value="-employees_count">Employees: High to Low</option>
                <option value="-cars_count">Cars: High to Low</option>
              </select>
            </div>
          </>
        }
        o_chips_row={
          <ActiveFilterChips a_chips={a_active_chips} onResetAll={o_url.reset} />
        }
      >
        {o_meta_options && (
          <>
            <FilterSection text_title="MANUFACTURER">
              <ToggleGroup
                a_options={o_meta_options.manufacturers.map((o_m) => ({
                  s_value: String(o_m.id),
                  text_label: o_m.name,
                }))}
                a_selected={a_manufacturer_ids}
                onChange={(a_next) => o_url.setArray('manufacturer_ids', a_next)}
              />
            </FilterSection>

            <FilterSection text_title="COUNTRY">
              <MultiSelectDropdown
                text_all_label="All Countries"
                a_options={o_meta_options.countries.map((text_country) => ({
                  s_value: text_country,
                  text_label: text_country,
                }))}
                a_selected={a_countries}
                onChange={(a_next) => o_url.setArray('countries', a_next)}
              />
            </FilterSection>

            <FilterSection text_title="CITY">
              <MultiSelectDropdown
                text_all_label="All Cities"
                a_options={o_meta_options.cities.map((text_city) => ({
                  s_value: text_city,
                  text_label: text_city,
                }))}
                a_selected={a_cities}
                onChange={(a_next) => o_url.setArray('cities', a_next)}
              />
            </FilterSection>
          </>
        )}
      </FilterPanel>

      {text_error && <p className="error-banner">{text_error}</p>}

      {is_loading ? (
        <div className="card-grid">
          {Array.from({ length: 6 }, (_, i_idx) => (
            <div key={i_idx} className="skeleton-card riveted" />
          ))}
        </div>
      ) : a_dealers.length === 0 ? (
        <div className="empty-state riveted">No dealers match the current filters.</div>
      ) : (
        <div className="card-grid">
          {a_dealers.map((o_dealer) => (
            <DealerCard
              key={o_dealer.id}
              o_dealer={o_dealer}
              onEdit={openEditModal}
              onDelete={(o_target) => {
                setDeleteError(null);
                setDeletingDealer(o_target);
              }}
            />
          ))}
        </div>
      )}

      <Pagination
        o_meta={o_pagination}
        i_shown={a_dealers.length}
        text_entity_label="REGISTERED DEALERS"
        onPageChange={(i_next_page) => o_url.setScalar('page', String(i_next_page))}
      />

      <Modal
        is_open={is_modal_open}
        text_title={o_editing_dealer ? 'EDIT DEALER RECORD' : 'ADD DEALER RECORD'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleFormSubmit} className="form-grid">
          {text_form_error && <p className="error-banner">{text_form_error}</p>}

          <div className="form-field">
            <label htmlFor="dealer-name">DEALERSHIP NAME</label>
            <input
              id="dealer-name"
              type="text"
              required
              value={o_form.text_name}
              onChange={(o_e) => setForm((o_prev) => ({ ...o_prev, text_name: o_e.target.value }))}
            />
            {o_form_errors.name && <span className="field-error">{o_form_errors.name[0]}</span>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="dealer-city">CITY</label>
              <input
                id="dealer-city"
                type="text"
                required
                value={o_form.text_city}
                onChange={(o_e) =>
                  setForm((o_prev) => ({ ...o_prev, text_city: o_e.target.value }))
                }
              />
              {o_form_errors.city && <span className="field-error">{o_form_errors.city[0]}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="dealer-country">COUNTRY</label>
              <input
                id="dealer-country"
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
          </div>

          <div className="form-field">
            <label htmlFor="dealer-employees">NUMBER OF EMPLOYEES</label>
            <input
              id="dealer-employees"
              type="number"
              min={0}
              required
              value={o_form.s_employees_count}
              onChange={(o_e) =>
                setForm((o_prev) => ({ ...o_prev, s_employees_count: o_e.target.value }))
              }
            />
            {o_form_errors.employees_count && (
              <span className="field-error">{o_form_errors.employees_count[0]}</span>
            )}
          </div>

          {o_meta_options && (
            <CheckboxGroup
              text_label="AUTHORIZED MANUFACTURERS"
              a_options={o_meta_options.manufacturers.map((o_m) => ({
                s_value: String(o_m.id),
                text_label: o_m.name,
              }))}
              a_selected={o_form.a_manufacturer_ids}
              onChange={(a_next) =>
                setForm((o_prev) => ({ ...o_prev, a_manufacturer_ids: a_next }))
              }
            />
          )}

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
        is_open={o_deleting_dealer !== null}
        text_item_label={o_deleting_dealer ? o_deleting_dealer.name : ''}
        text_error={text_delete_error}
        is_loading={is_deleting}
        onCancel={() => setDeletingDealer(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
