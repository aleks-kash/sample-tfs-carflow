import { useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, RotateCcw, Undo2 } from 'lucide-react';
import type {
  BodySize,
  ChassisCar,
  CarsSettings,
  FuelType,
  ManufacturerKey,
  NavTab,
  PaintKey,
} from './types/cars';
import {
  createBackendCar,
  deleteBackendCar,
  updateBackendCar,
} from './api/carsApi';
import { DEFAULT_SETTINGS } from './data/carsData';
import { HeaderNav } from './components/HeaderNav';
import { type ActiveFilters, FilterPanel } from './components/FilterPanel';
import { ChassisCard } from './components/ChassisCard';
import { PaginationFooter } from './components/PaginationFooter';
import { CarModal } from './components/CarModal';
import { useCarsData } from './hooks/useCarsData';
import { DealerNetworkView } from './views/DealerNetworkView';
import { ManufacturersView } from './views/ManufacturersView';
import { SettingsView } from './views/SettingsView';
import { parseUrlState, writeUrlState } from './utils/urlState';

const STORAGE_SETTINGS_KEY = 'carflow_cars_settings_v1';

const EMPTY_FILTERS: ActiveFilters = {
  manufacturers: [],
  dealerId: 'ALL',
  bodySizes: [],
  paints: [],
  fuels: [],
};

function loadStoredSettings(): CarsSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const o_initial_url = useMemo(() => parseUrlState(), []);
  const [o_settings, setSettings] = useState<CarsSettings>(() => {
    const o_stored = loadStoredSettings();
    return o_initial_url.i_per_page
      ? { ...o_stored, itemsPerPage: o_initial_url.i_per_page }
      : o_stored;
  });
  const [s_active_tab, setActiveTab] = useState<NavTab>(o_initial_url.s_tab);
  const [text_search_query, setSearchQuery] = useState(o_initial_url.text_search);
  const [text_applied_search, setAppliedSearch] = useState(o_initial_url.text_search);
  const [o_filters, setFilters] = useState<ActiveFilters>(o_initial_url.o_filters);
  const [o_applied_filters, setAppliedFilters] = useState<ActiveFilters>(o_initial_url.o_filters);
  const [i_current_page, setCurrentPage] = useState(o_initial_url.i_page);

  const itemsPerPage = o_settings.itemsPerPage || 6;

  const {
    a_cars: cars,
    setCars,
    a_page_cars,
    i_total_pages,
    i_total_filtered,
    is_loading,
    is_cars_loading,
    setCarsLoading,
    text_api_error,
    a_dealers: dealers,
    setDealers,
    a_manufacturers: manufacturers,
    setManufacturers,
    a_manufacturers_info,
    setManufacturersInfo,
    o_mfr_id_map,
    setMfrIdMap,
    o_dealer_id_map,
    setDealerIdMap,
    triggerRefresh,
  } = useCarsData({
    o_applied_filters: o_applied_filters,
    text_applied_search: text_applied_search,
    i_current_page: i_current_page,
    i_items_per_page: itemsPerPage,
  });

  // Modal state
  const [is_modal_open, setModalOpen] = useState(false);
  const [s_modal_mode, setModalMode] = useState<'add' | 'edit' | 'inspect'>('add');
  const [o_selected_car, setSelectedCar] = useState<ChassisCar | null>(null);

  // o_toast with undo support for remove action
  const [o_toast, setToast] = useState<{
    message: string;
    removedCar?: ChassisCar;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(o_settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [o_settings]);

  // Sync URL address bar whenever tab, applied o_filters, search, page, or per-page changes
  useEffect(() => {
    writeUrlState({
      s_tab: s_active_tab,
      o_filters: o_applied_filters,
      text_search: text_applied_search,
      i_page: i_current_page,
      i_per_page: o_settings.itemsPerPage || 6,
    });
  }, [s_active_tab, o_applied_filters, text_applied_search, i_current_page, o_settings.itemsPerPage]);

  // Support browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const o_parsed = parseUrlState();
      setActiveTab(o_parsed.s_tab);
      setFilters(o_parsed.o_filters);
      setAppliedFilters(o_parsed.o_filters);
      setSearchQuery(o_parsed.text_search);
      setAppliedSearch(o_parsed.text_search);
      setCurrentPage(o_parsed.i_page);
      if (o_parsed.i_per_page) {
        setSettings((o_prev) => ({ ...o_prev, itemsPerPage: o_parsed.i_per_page! }));
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Auto-dismiss o_toast after 5s
  useEffect(() => {
    if (!o_toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [o_toast]);

  const is_filters_dirty = useMemo(
    () =>
      JSON.stringify(o_filters) !== JSON.stringify(o_applied_filters) ||
      text_search_query.trim() !== text_applied_search.trim(),
    [o_filters, o_applied_filters, text_search_query, text_applied_search],
  );

  const handleApplyFilters = () => {
    setAppliedFilters(o_filters);
    setAppliedSearch(text_search_query);
    setCurrentPage(1);
    triggerRefresh();
  };

  const totalPages = i_total_pages;
  const safePage = Math.min(i_current_page, totalPages);
  const paginatedCars = a_page_cars;

  // Filter Handlers (update draft state only; backend request fires on APPLY o_filters)
  const handleToggleManufacturer = (marque: ManufacturerKey | 'ALL') => {
    setCurrentPage(1);
    if (marque === 'ALL') {
      setFilters((prev) => ({ ...prev, manufacturers: [] }));
      return;
    }
    setFilters((prev) => {
      const exists = prev.manufacturers.includes(marque);
      return {
        ...prev,
        manufacturers: exists
          ? prev.manufacturers.filter((m) => m !== marque)
          : [...prev.manufacturers, marque],
      };
    });
  };

  const handleDealerChange = (dealerId: string) => {
    setCurrentPage(1);
    setFilters((prev) => ({ ...prev, dealerId }));
  };

  const handleToggleBodySize = (size: BodySize) => {
    setCurrentPage(1);
    setFilters((prev) => {
      const exists = prev.bodySizes.includes(size);
      return {
        ...prev,
        bodySizes: exists
          ? prev.bodySizes.filter((s) => s !== size)
          : [...prev.bodySizes, size],
      };
    });
  };

  const handleTogglePaint = (paint: PaintKey) => {
    setCurrentPage(1);
    setFilters((prev) => {
      const exists = prev.paints.includes(paint);
      return {
        ...prev,
        paints: exists
          ? prev.paints.filter((p) => p !== paint)
          : [...prev.paints, paint],
      };
    });
  };

  const handleToggleFuel = (fuel: FuelType) => {
    setCurrentPage(1);
    setFilters((prev) => {
      const exists = prev.fuels.includes(fuel);
      return {
        ...prev,
        fuels: exists
          ? prev.fuels.filter((f) => f !== fuel)
          : [...prev.fuels, fuel],
      };
    });
  };

  const handleRemoveChip = (category: keyof ActiveFilters) => {
    setCurrentPage(1);
    setFilters((prev) => ({
      ...prev,
      [category]: category === 'dealerId' ? 'ALL' : [],
    }));
  };

  const handleClearAllFilters = () => {
    setCarsLoading(true);
    setCurrentPage(1);
    setSearchQuery('');
    setAppliedSearch('');
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    triggerRefresh();
  };

  // Update draft search input (applied when user clicks APPLY o_filters or presses Enter)
  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
  };

  // CRUD Handlers
  const openAddModal = () => {
    setSelectedCar(null);
    setModalMode('add');
    setModalOpen(true);
  };

  const openEditModal = (car: ChassisCar) => {
    setSelectedCar(car);
    setModalMode('edit');
    setModalOpen(true);
  };

  const openInspectModal = (car: ChassisCar) => {
    setSelectedCar(car);
    setModalMode('inspect');
    setModalOpen(true);
  };

  const handleSaveCar = async (savedCar: ChassisCar) => {
    try {
      if (s_modal_mode === 'edit' && savedCar.backendId) {
        const o_updated = await updateBackendCar(
          savedCar.backendId,
          savedCar,
          o_mfr_id_map,
          o_dealer_id_map,
        );
        setCars((prev) => prev.map((c) => (c.id === savedCar.id ? o_updated : c)));
        setToast({
          message: `Updated Chassis #${o_updated.chassisNumber} (${o_updated.modelName}).`,
        });
      } else {
        const o_created = await createBackendCar(savedCar, o_mfr_id_map, o_dealer_id_map);
        setCars((prev) => [o_created, ...prev]);
        setActiveTab('ALL_CARS');
        setCurrentPage(1);
        setToast({
          message: `Registered Chassis #${o_created.chassisNumber} (${o_created.modelName}).`,
        });
      }
      setModalOpen(false);
      triggerRefresh();
    } catch (e_err: unknown) {
      setToast({
        message: e_err instanceof Error ? e_err.message : 'Failed to save car to backend.',
      });
    }
  };

  const handleRemoveCar = async (car: ChassisCar) => {
    try {
      if (car.backendId) {
        await deleteBackendCar(car.backendId);
      }
      setCars((prev) => prev.filter((c) => c.id !== car.id));
      triggerRefresh();
      setToast({
        message: `Removed Chassis #${car.chassisNumber} (${car.modelName}) from logbook.`,
      });
    } catch (e_err: unknown) {
      setToast({
        message: e_err instanceof Error ? e_err.message : 'Failed to remove car from backend.',
      });
    }
  };

  const handleUndoRemove = () => {
    if (!o_toast?.removedCar) return;
    const restored = o_toast.removedCar;
    setCars((prev) => [restored, ...prev]);
    setToast({
      message: `Restored Chassis #${restored.chassisNumber} to registry.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Heritage Masthead & Racing-Striped Navigation */}
      <HeaderNav
        activeTab={s_active_tab}
        onTabChange={setActiveTab}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-8 pt-4 pb-8">
        {text_api_error && (
          <div className="mb-4 px-4 py-3 rounded-[4px] bg-[#FCEAEA] border border-[#D48A8A] text-[14px] font-bold text-[#8E2424]">
            {text_api_error}
          </div>
        )}
        {s_active_tab === 'ALL_CARS' && (
          <>
            <FilterPanel
              filters={o_filters}
              dealers={dealers}
              manufacturers={manufacturers}
              searchQuery={text_search_query}
              onSearchChange={handleSearchChange}
              onApplyFilters={handleApplyFilters}
              onAddCarClick={openAddModal}
              isDirty={is_filters_dirty}
              isLoading={is_cars_loading}
              onToggleManufacturer={handleToggleManufacturer}
              onDealerChange={handleDealerChange}
              onToggleBodySize={handleToggleBodySize}
              onTogglePaint={handleTogglePaint}
              onToggleFuel={handleToggleFuel}
              onRemoveChip={handleRemoveChip}
              onClearAll={handleClearAllFilters}
            />

            {/* Chassis Card Grid / Loading Spinner / Empty State */}
            {is_loading || is_cars_loading ? (
              <section
                aria-label="Loading Vehicles"
                className="mt-5 heritage-card relative rounded-[6px] py-16 px-6 flex flex-col items-center justify-center text-center"
              >
                <span className="brass-rivet absolute top-2.5 left-2.5" aria-hidden="true" />
                <span className="brass-rivet absolute top-2.5 right-2.5" aria-hidden="true" />
                <span className="brass-rivet absolute bottom-2.5 left-2.5" aria-hidden="true" />
                <span className="brass-rivet absolute bottom-2.5 right-2.5" aria-hidden="true" />
                <Loader2 className="w-10 h-10 text-[#1A5634] animate-spin" aria-hidden="true" />
                <p className="mt-4 text-[13px] font-extrabold tracking-[0.14em] text-[#5B5242] uppercase">
                  LOADING CHASSIS LOGBOOK...
                </p>
              </section>
            ) : paginatedCars.length > 0 ? (
              <section
                aria-label="Registered Vehicles"
                className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {paginatedCars.map((car) => (
                  <ChassisCard
                    key={car.id}
                    car={car}
                    onEdit={openEditModal}
                    onRemove={handleRemoveCar}
                    onInspect={openInspectModal}
                  />
                ))}
              </section>
            ) : (
              /* Clean Heritage Empty State */
              <section className="mt-5 heritage-card relative rounded-[6px] py-14 px-6 text-center">
                <span className="brass-rivet absolute top-2.5 left-2.5" aria-hidden="true" />
                <span className="brass-rivet absolute top-2.5 right-2.5" aria-hidden="true" />
                <span className="brass-rivet absolute bottom-2.5 left-2.5" aria-hidden="true" />
                <span className="brass-rivet absolute bottom-2.5 right-2.5" aria-hidden="true" />
                <p className="text-[12px] font-extrabold tracking-[0.14em] text-[#6B5F4C] uppercase">
                  NO MATCHING CHASSIS ENTRIES
                </p>
                <h2 className="text-[24px] font-extrabold text-[#1C2126] uppercase mt-1">
                  No vehicles match the active selectors
                </h2>
                <p className="text-[15px] text-[#5B5242] mt-1 max-w-md mx-auto">
                  Adjust or reset your manufacturer, paint work, or fuel propulsion o_filters, or register a new chassis into the logbook.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="btn-brass h-9 px-4 rounded-[4px] text-[13px] font-extrabold tracking-wider text-[#221B11] uppercase inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>RESET ALL o_filters</span>
                  </button>
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="btn-terracotta h-9 px-4 rounded-[4px] text-[13px] font-extrabold tracking-wider text-[#FBF7EC] uppercase inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>REGISTER NEW CAR</span>
                  </button>
                </div>
              </section>
            )}

            <PaginationFooter
              currentPage={safePage}
              totalPages={totalPages}
              showingCount={paginatedCars.length}
              totalFilteredCount={i_total_filtered}
              itemsPerPage={itemsPerPage}
              onPageChange={(p) => {
                setCarsLoading(true);
                setCurrentPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onItemsPerPageChange={(count) => {
                setCarsLoading(true);
                setSettings((prev) => ({ ...prev, itemsPerPage: count }));
                setCurrentPage(1);
              }}
            />
          </>
        )}

        {s_active_tab === 'MANUFACTURERS' && (
          <ManufacturersView
            cars={cars}
            manufacturers={a_manufacturers_info}
            manufacturerIdMap={o_mfr_id_map}
            onManufacturerCreated={(o_created) => {
              setManufacturersInfo((a_prev) =>
                [...a_prev, o_created.o_next].sort((a, b) => a.name.localeCompare(b.name)),
              );
              setManufacturers((a_prev) =>
                [...a_prev, o_created.o_next.key].sort((a, b) => a.localeCompare(b)),
              );
              setMfrIdMap((o_prev) => ({
                ...o_prev,
                [o_created.o_next.key]: o_created.k_manufacturer,
              }));
              setToast({ message: `Added manufacturer "${o_created.o_next.name}".` });
            }}
            onManufacturerUpdated={(o_updated) => {
              setManufacturersInfo((a_prev) =>
                a_prev.map((o_m) => (o_m.key === o_updated.s_old_key ? o_updated.o_next : o_m)),
              );
              setManufacturers((a_prev) =>
                a_prev.map((s_k) => (s_k === o_updated.s_old_key ? o_updated.o_next.key : s_k)),
              );
              setMfrIdMap((o_prev) => {
                const o_next = { ...o_prev };
                const k_id = o_next[o_updated.s_old_key];
                delete o_next[o_updated.s_old_key];
                if (k_id) o_next[o_updated.o_next.key] = k_id;
                return o_next;
              });
              setToast({ message: `Updated manufacturer "${o_updated.o_next.name}".` });
            }}
            onManufacturerDeleted={(s_key) => {
              setManufacturersInfo((a_prev) => a_prev.filter((o_m) => o_m.key !== s_key));
              setManufacturers((a_prev) => a_prev.filter((s_k) => s_k !== s_key));
              setMfrIdMap((o_prev) => {
                const o_next = { ...o_prev };
                delete o_next[s_key];
                return o_next;
              });
              setToast({ message: `Removed manufacturer "${s_key}".` });
            }}
            onSelectMarque={(marque) => {
              const o_next = { ...EMPTY_FILTERS, manufacturers: [marque] };
              setCarsLoading(true);
              setFilters(o_next);
              setAppliedFilters(o_next);
              setSearchQuery('');
              setAppliedSearch('');
              setCurrentPage(1);
              setActiveTab('ALL_CARS');
            }}
          />
        )}

        {s_active_tab === 'DEALERS' && (
          <DealerNetworkView
            dealers={dealers}
            dealerIdMap={o_dealer_id_map}
            cars={cars}
            onDealerCreated={(o_created) => {
              setDealers((a_prev) => [o_created.o_next, ...a_prev]);
              setDealerIdMap((o_prev) => ({
                ...o_prev,
                [o_created.o_next.id]: o_created.k_dealer,
              }));
              setToast({ message: `Added dealer "${o_created.o_next.name}".` });
            }}
            onDealerUpdated={(o_updated) => {
              setDealers((a_prev) => a_prev.map((o_d) => (o_d.id === o_updated.id ? o_updated : o_d)));
              setToast({ message: `Updated dealer "${o_updated.name}".` });
            }}
            onDealerDeleted={(s_dealer_id) => {
              setDealers((a_prev) => a_prev.filter((o_d) => o_d.id !== s_dealer_id));
              setDealerIdMap((o_prev) => {
                const o_next = { ...o_prev };
                delete o_next[s_dealer_id];
                return o_next;
              });
              setToast({ message: 'Dealer removed.' });
            }}
            onSelectDealer={(dealerId) => {
              const o_next = { ...EMPTY_FILTERS, dealerId };
              setCarsLoading(true);
              setFilters(o_next);
              setAppliedFilters(o_next);
              setSearchQuery('');
              setAppliedSearch('');
              setCurrentPage(1);
              setActiveTab('ALL_CARS');
            }}
          />
        )}

        {s_active_tab === 'SETTINGS' && <SettingsView />}
      </main>

      {/* Add / Edit / Inspect Chassis Modal */}
      {is_modal_open && (
        <CarModal
          key={`${s_modal_mode}-${o_selected_car?.id ?? 'new'}`}
          isOpen={is_modal_open}
        mode={s_modal_mode}
        car={o_selected_car}
        dealers={dealers}
        manufacturers={a_manufacturers_info}
        defaultStatus={o_settings.defaultStatus}
        distanceUnit={o_settings.distanceUnit}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCar}
          onSwitchToEdit={() => setModalMode('edit')}
        />
      )}

      {/* Heritage Feedback o_toast with Undo */}
      {o_toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-md bg-[#1C242B] text-[#FBF7EC] border border-[#8E7A55] rounded-[5px] shadow-xl px-4 py-3 flex items-center gap-3"
        >
          <span className="text-[13.5px] font-bold tracking-wide">
            {o_toast.message}
          </span>
          {o_toast.removedCar && (
            <button
              type="button"
              onClick={handleUndoRemove}
              className="px-2.5 py-1 rounded-[3px] bg-[#D6632A] hover:bg-[#E26E35] text-[#FBF7EC] text-[12px] font-extrabold tracking-wider uppercase inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>UNDO</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
