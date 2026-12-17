import { useEffect, useMemo, useState } from 'react';
import { createCar, deleteCar, fetchCars, updateCar } from '../api/cars';
import type { CarPayload } from '../api/cars';
import { ApiError } from '../api/client';
import { fetchFilterMeta } from '../api/meta';
import { CarCard } from '../components/CarCard';
import { CarSilhouette } from '../components/CarSilhouette';
import { ConfirmDelete } from '../components/ConfirmDelete';
import { ActiveFilterChips } from '../components/filters/ActiveFilterChips';
import type { ActiveFilterChip } from '../components/filters/ActiveFilterChips';
import { ColorChipGroup } from '../components/filters/ColorChipGroup';
import { FilterPanel, FilterSection } from '../components/filters/FilterPanel';
import { IconChoiceGroup } from '../components/filters/IconChoiceGroup';
import { MultiSelectDropdown } from '../components/filters/MultiSelectDropdown';
import { ToggleGroup } from '../components/filters/ToggleGroup';
import { FuelIcon } from '../components/FuelIcon';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { useDebouncedParam, useUrlFilters } from '../hooks/useUrlFilters';
import type { Car, CarFuel, CarSize, FilterMeta, PaginationMeta } from '../types';

/**
 * Form state for creating or editing a car.
 */
interface CarFormState {
  /** Selected manufacturer ID string. */
  s_manufacturer_id: string;
  /** Selected dealer ID string (empty for unassigned). */
  s_dealer_id: string;
  /** Model name. */
  text_model: string;
  /** Size enum value. */
  s_size: CarSize;
  /** Color name. */
  text_color: string;
  /** Fuel enum value. */
  s_fuel: CarFuel;
  /** Production year string. */
  s_year: string;
  /** Price string. */
  m_price: string;
}

/**
 * All Cars page styled as a heritage motorsport chassis logbook with live filtering and CRUD.
 *
 * @returns Rendered Cars page.
 */
export function CarsPage() {
  const o_url = useUrlFilters();

  const [o_meta_options, setMetaOptions] = useState<FilterMeta | null>(null);
  const [a_cars, setCars] = useState<Car[]>([]);
  const [o_pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [is_loading, setLoading] = useState<boolean>(false);
  const [text_error, setError] = useState<string | null>(null);
  const [i_reload_tick, setReloadTick] = useState<number>(0);

  const [text_search_input, setSearchInput] = useDebouncedParam('search');
  const [s_year_from_input, setYearFromInput] = useDebouncedParam('year_from');
  const [s_year_to_input, setYearToInput] = useDebouncedParam('year_to');
  const [m_price_from_input, setPriceFromInput] = useDebouncedParam('price_from');
  const [m_price_to_input, setPriceToInput] = useDebouncedParam('price_to');

  const [is_modal_open, setModalOpen] = useState<boolean>(false);
  const [o_editing_car, setEditingCar] = useState<Car | null>(null);
  const [o_form, setForm] = useState<CarFormState>({
    s_manufacturer_id: '',
    s_dealer_id: '',
    text_model: '',
    s_size: 'compact',
    text_color: '',
    s_fuel: 'petrol',
    s_year: '2025',
    m_price: '25000.00',
  });
  const [o_form_errors, setFormErrors] = useState<Record<string, string[]>>({});
  const [text_form_error, setFormError] = useState<string | null>(null);
  const [is_submitting, setSubmitting] = useState<boolean>(false);

  const [o_deleting_car, setDeletingCar] = useState<Car | null>(null);
  const [text_delete_error, setDeleteError] = useState<string | null>(null);
  const [is_deleting, setDeleting] = useState<boolean>(false);

  const a_manufacturer_ids = o_url.getArray('manufacturer_ids');
  const a_dealer_ids = o_url.getArray('dealer_ids');
  const a_sizes = o_url.getArray('sizes') as CarSize[];
  const a_colors = o_url.getArray('colors');
  const a_fuels = o_url.getArray('fuels') as CarFuel[];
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

    fetchCars(
      {
        manufacturer_ids: a_manufacturer_ids.map(Number),
        dealer_ids: a_dealer_ids.map(Number),
        sizes: a_sizes,
        colors: a_colors,
        fuels: a_fuels,
        year_from: o_url.getScalar('year_from') || undefined,
        year_to: o_url.getScalar('year_to') || undefined,
        price_from: o_url.getScalar('price_from') || undefined,
        price_to: o_url.getScalar('price_to') || undefined,
        search: o_url.getScalar('search') || undefined,
        sort: s_sort,
        page: i_page,
        per_page: 12,
      },
      o_controller.signal,
    )
      .then((o_response) => {
        setCars(o_response.data);
        setPagination(o_response.meta);
      })
      .catch((e_err: unknown) => {
        if ((e_err as Error).name !== 'AbortError') {
          setError(e_err instanceof Error ? e_err.message : 'Failed to load cars.');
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

  const a_allowed_dealers = useMemo(() => {
    if (!o_meta_options || !o_form.s_manufacturer_id) {
      return [];
    }
    const i_manufacturer_id = Number(o_form.s_manufacturer_id);
    return o_meta_options.dealers.filter((o_dealer) =>
      o_dealer.manufacturer_ids.includes(i_manufacturer_id),
    );
  }, [o_meta_options, o_form.s_manufacturer_id]);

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

    for (const s_id of a_dealer_ids) {
      const o_found = o_meta_options?.dealers.find((o_d) => String(o_d.id) === s_id);
      a_list.push({
        s_key: `dealer-${s_id}`,
        text_label: `DEALER: ${(o_found?.name ?? `#${s_id}`).toUpperCase()}`,
        onRemove: () => o_url.removeValue('dealer_ids', s_id),
      });
    }

    for (const s_size of a_sizes) {
      a_list.push({
        s_key: `size-${s_size}`,
        text_label: `SIZE: ${s_size.toUpperCase()}`,
        onRemove: () => o_url.removeValue('sizes', s_size),
      });
    }

    for (const s_fuel of a_fuels) {
      a_list.push({
        s_key: `fuel-${s_fuel}`,
        text_label: `FUEL: ${s_fuel.toUpperCase()}`,
        onRemove: () => o_url.removeValue('fuels', s_fuel),
      });
    }

    for (const text_color of a_colors) {
      a_list.push({
        s_key: `color-${text_color}`,
        text_label: `COLOR: ${text_color.toUpperCase()}`,
        onRemove: () => o_url.removeValue('colors', text_color),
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

    const s_year_from = o_url.getScalar('year_from');
    const s_year_to = o_url.getScalar('year_to');
    if (s_year_from || s_year_to) {
      a_list.push({
        s_key: 'year',
        text_label: `YEAR: ${s_year_from || 'ANY'}–${s_year_to || 'ANY'}`,
        onRemove: () => {
          o_url.removeValue('year_from');
          o_url.removeValue('year_to');
        },
      });
    }

    const m_price_from = o_url.getScalar('price_from');
    const m_price_to = o_url.getScalar('price_to');
    if (m_price_from || m_price_to) {
      a_list.push({
        s_key: 'price',
        text_label: `PRICE: $${m_price_from || '0'}–$${m_price_to || 'MAX'}`,
        onRemove: () => {
          o_url.removeValue('price_from');
          o_url.removeValue('price_to');
        },
      });
    }

    return a_list;
  }, [a_manufacturer_ids, a_dealer_ids, a_sizes, a_fuels, a_colors, o_meta_options, o_url]);

  const openCreateModal = (): void => {
    const s_default_manufacturer = o_meta_options?.manufacturers[0]
      ? String(o_meta_options.manufacturers[0].id)
      : '';
    setEditingCar(null);
    setForm({
      s_manufacturer_id: s_default_manufacturer,
      s_dealer_id: '',
      text_model: '',
      s_size: 'compact',
      text_color: '',
      s_fuel: 'petrol',
      s_year: '2025',
      m_price: '25000.00',
    });
    setFormErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (o_car: Car): void => {
    setEditingCar(o_car);
    setForm({
      s_manufacturer_id: String(o_car.manufacturer_id),
      s_dealer_id: o_car.dealer_id !== null ? String(o_car.dealer_id) : '',
      text_model: o_car.model,
      s_size: o_car.size,
      text_color: o_car.color,
      s_fuel: o_car.fuel,
      s_year: String(o_car.year),
      m_price: o_car.price,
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

    const o_payload: CarPayload = {
      manufacturer_id: Number(o_form.s_manufacturer_id),
      dealer_id: o_form.s_dealer_id ? Number(o_form.s_dealer_id) : null,
      model: o_form.text_model.trim(),
      size: o_form.s_size,
      color: o_form.text_color.trim(),
      fuel: o_form.s_fuel,
      year: Number(o_form.s_year),
      price: o_form.m_price.trim(),
    };

    try {
      if (o_editing_car) {
        await updateCar(o_editing_car.id, o_payload);
      } else {
        await createCar(o_payload);
      }
      setModalOpen(false);
      setReloadTick((i_prev) => i_prev + 1);
    } catch (e_err: unknown) {
      if (e_err instanceof ApiError) {
        setFormError(e_err.message);
        setFormErrors(e_err.o_field_errors);
      } else {
        setFormError('Failed to save car.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!o_deleting_car) {
      return;
    }
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteCar(o_deleting_car.id);
      setDeletingCar(null);
      setReloadTick((i_prev) => i_prev + 1);
    } catch (e_err: unknown) {
      setDeleteError(e_err instanceof Error ? e_err.message : 'Failed to delete car.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <h1>ALL CARS</h1>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + ADD CAR
        </button>
      </div>

      <FilterPanel
        o_secondary_row={
          <>
            <div className="compact-field">
              <label htmlFor="car-search">MODEL SEARCH</label>
              <input
                id="car-search"
                type="text"
                value={text_search_input}
                placeholder="e.g. Corolla"
                onChange={(o_e) => setSearchInput(o_e.target.value)}
              />
            </div>

            <div className="compact-field">
              <label>YEAR RANGE</label>
              <div className="compact-range">
                <input
                  type="number"
                  placeholder="From"
                  value={s_year_from_input}
                  onChange={(o_e) => setYearFromInput(o_e.target.value)}
                />
                <input
                  type="number"
                  placeholder="To"
                  value={s_year_to_input}
                  onChange={(o_e) => setYearToInput(o_e.target.value)}
                />
              </div>
            </div>

            <div className="compact-field">
              <label>PRICE RANGE ($)</label>
              <div className="compact-range">
                <input
                  type="number"
                  placeholder="Min"
                  value={m_price_from_input}
                  onChange={(o_e) => setPriceFromInput(o_e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={m_price_to_input}
                  onChange={(o_e) => setPriceToInput(o_e.target.value)}
                />
              </div>
            </div>

            <div className="compact-field">
              <label htmlFor="car-sort">SORT BY</label>
              <select
                id="car-sort"
                value={s_sort}
                onChange={(o_e) => o_url.setScalar('sort', o_e.target.value)}
              >
                <option value="-id">Newest added</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="-year">Year: Newest</option>
                <option value="year">Year: Oldest</option>
                <option value="model">Model: A–Z</option>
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

            <FilterSection text_title="DEALER LOCATION">
              <MultiSelectDropdown
                text_all_label="All Paddock Dealers"
                a_options={o_meta_options.dealers.map((o_d) => ({
                  s_value: String(o_d.id),
                  text_label: `${o_d.name} (${o_d.city})`,
                }))}
                a_selected={a_dealer_ids}
                onChange={(a_next) => o_url.setArray('dealer_ids', a_next)}
              />
            </FilterSection>

            <FilterSection text_title="BODY SIZE">
              <IconChoiceGroup
                a_options={o_meta_options.sizes.map((s_size) => ({
                  s_value: s_size,
                  text_label: s_size,
                  o_icon: <CarSilhouette s_size={s_size} s_fill="#22292b" i_width={44} />,
                }))}
                a_selected={a_sizes}
                onChange={(a_next) => o_url.setArray('sizes', a_next)}
              />
            </FilterSection>

            <FilterSection text_title="PAINT WORK (COLOR)">
              <ColorChipGroup
                a_colors={o_meta_options.colors}
                a_selected={a_colors}
                onChange={(a_next) => o_url.setArray('colors', a_next)}
              />
            </FilterSection>

            <FilterSection text_title="FUEL PROPULSION">
              <IconChoiceGroup
                a_options={o_meta_options.fuels.map((s_fuel) => ({
                  s_value: s_fuel,
                  text_label: s_fuel,
                  o_icon: <FuelIcon s_fuel={s_fuel} />,
                }))}
                a_selected={a_fuels}
                onChange={(a_next) => o_url.setArray('fuels', a_next)}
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
      ) : a_cars.length === 0 ? (
        <div className="empty-state riveted">No cars match the current filters.</div>
      ) : (
        <div className="card-grid">
          {a_cars.map((o_car) => (
            <CarCard
              key={o_car.id}
              o_car={o_car}
              onEdit={openEditModal}
              onDelete={(o_target) => {
                setDeleteError(null);
                setDeletingCar(o_target);
              }}
            />
          ))}
        </div>
      )}

      <Pagination
        o_meta={o_pagination}
        i_shown={a_cars.length}
        text_entity_label="REGISTERED CARS"
        onPageChange={(i_next_page) => o_url.setScalar('page', String(i_next_page))}
      />

      <Modal
        is_open={is_modal_open}
        text_title={o_editing_car ? 'EDIT CHASSIS RECORD' : 'ADD CHASSIS RECORD'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleFormSubmit} className="form-grid">
          {text_form_error && <p className="error-banner">{text_form_error}</p>}

          <div className="form-field">
            <label htmlFor="form-manufacturer">MANUFACTURER</label>
            <select
              id="form-manufacturer"
              required
              value={o_form.s_manufacturer_id}
              onChange={(o_e) =>
                setForm((o_prev) => ({
                  ...o_prev,
                  s_manufacturer_id: o_e.target.value,
                  s_dealer_id: '',
                }))
              }
            >
              <option value="">Select manufacturer</option>
              {o_meta_options?.manufacturers.map((o_m) => (
                <option key={o_m.id} value={o_m.id}>
                  {o_m.name}
                </option>
              ))}
            </select>
            {o_form_errors.manufacturer_id && (
              <span className="field-error">{o_form_errors.manufacturer_id[0]}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="form-dealer">DEALER (AUTHORIZED FOR MANUFACTURER)</label>
            <select
              id="form-dealer"
              value={o_form.s_dealer_id}
              onChange={(o_e) => setForm((o_prev) => ({ ...o_prev, s_dealer_id: o_e.target.value }))}
            >
              <option value="">Unassigned</option>
              {a_allowed_dealers.map((o_d) => (
                <option key={o_d.id} value={o_d.id}>
                  {o_d.name} ({o_d.city})
                </option>
              ))}
            </select>
            {o_form_errors.dealer_id && (
              <span className="field-error">{o_form_errors.dealer_id[0]}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="form-model">MODEL</label>
            <input
              id="form-model"
              type="text"
              required
              value={o_form.text_model}
              onChange={(o_e) => setForm((o_prev) => ({ ...o_prev, text_model: o_e.target.value }))}
            />
            {o_form_errors.model && <span className="field-error">{o_form_errors.model[0]}</span>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="form-size">BODY SIZE</label>
              <select
                id="form-size"
                value={o_form.s_size}
                onChange={(o_e) =>
                  setForm((o_prev) => ({ ...o_prev, s_size: o_e.target.value as CarSize }))
                }
              >
                {(
                  o_meta_options?.sizes ?? [
                    'small',
                    'compact',
                    'midsize',
                    'fullsize',
                    'suv',
                    'truck',
                  ]
                ).map((s_size) => (
                  <option key={s_size} value={s_size}>
                    {s_size}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="form-fuel">FUEL PROPULSION</label>
              <select
                id="form-fuel"
                value={o_form.s_fuel}
                onChange={(o_e) =>
                  setForm((o_prev) => ({ ...o_prev, s_fuel: o_e.target.value as CarFuel }))
                }
              >
                {(o_meta_options?.fuels ?? ['petrol', 'diesel', 'electric', 'hybrid', 'lpg']).map(
                  (s_fuel) => (
                    <option key={s_fuel} value={s_fuel}>
                      {s_fuel}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="form-color">PAINT COLOR</label>
              <input
                id="form-color"
                type="text"
                required
                value={o_form.text_color}
                onChange={(o_e) =>
                  setForm((o_prev) => ({ ...o_prev, text_color: o_e.target.value }))
                }
              />
              {o_form_errors.color && (
                <span className="field-error">{o_form_errors.color[0]}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="form-year">YEAR</label>
              <input
                id="form-year"
                type="number"
                required
                min={1900}
                max={2030}
                value={o_form.s_year}
                onChange={(o_e) => setForm((o_prev) => ({ ...o_prev, s_year: o_e.target.value }))}
              />
              {o_form_errors.year && <span className="field-error">{o_form_errors.year[0]}</span>}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="form-price">PRICE ($)</label>
            <input
              id="form-price"
              type="number"
              step="0.01"
              min="0"
              required
              value={o_form.m_price}
              onChange={(o_e) => setForm((o_prev) => ({ ...o_prev, m_price: o_e.target.value }))}
            />
            {o_form_errors.price && <span className="field-error">{o_form_errors.price[0]}</span>}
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
        is_open={o_deleting_car !== null}
        text_item_label={o_deleting_car ? `${o_deleting_car.model} (#${o_deleting_car.id})` : ''}
        text_error={text_delete_error}
        is_loading={is_deleting}
        onCancel={() => setDeletingCar(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
