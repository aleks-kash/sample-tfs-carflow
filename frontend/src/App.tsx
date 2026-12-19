import { useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, RotateCcw, Undo2 } from 'lucide-react';
import type {
  BodySize,
  ChassisCar,
  DealerLocation,
  FleetSettings,
  FuelType,
  ManufacturerInfo,
  ManufacturerKey,
  NavTab,
  PaintKey,
} from './types/fleet';
import {
  createBackendCar,
  deleteBackendCar,
  fetchBackendCarsPage,
  fetchBackendFleetData,
  updateBackendCar,
} from './api/fleetApi';
import { DEFAULT_SETTINGS } from './data/fleetData';
import { HeaderNav } from './components/HeaderNav';
import { type ActiveFilters, FilterPanel } from './components/FilterPanel';
import { ChassisCard } from './components/ChassisCard';
import { PaginationFooter } from './components/PaginationFooter';
import { CarModal } from './components/CarModal';
import {
  DealerNetworkView,
  ManufacturersView,
  SettingsView,
} from './components/SecondaryViews';
import { parseUrlState, writeUrlState } from './utils/urlState';

const STORAGE_SETTINGS_KEY = 'carflow_fleet_settings_v1';

const EMPTY_FILTERS: ActiveFilters = {
  manufacturers: [],
  dealerId: 'ALL',
  bodySizes: [],
  paints: [],
  fuels: [],
};

function loadStoredSettings(): FleetSettings {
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
  const [cars, setCars] = useState<ChassisCar[]>([]);
  const [a_page_cars, setPageCars] = useState<ChassisCar[]>([]);
  const [i_total_pages, setTotalPages] = useState<number>(1);
  const [i_total_filtered, setTotalFiltered] = useState<number>(0);
  const [is_cars_loading, setCarsLoading] = useState<boolean>(false);
  const [is_meta_ready, setMetaReady] = useState<boolean>(false);
  const [i_refresh_tick, setRefreshTick] = useState<number>(0);
  const [dealers, setDealers] = useState<DealerLocation[]>([]);
  const [manufacturers, setManufacturers] = useState<ManufacturerKey[]>([]);
  const [a_manufacturers_info, setManufacturersInfo] = useState<ManufacturerInfo[]>([]);
  const [o_mfr_id_map, setMfrIdMap] = useState<Record<string, number>>({});
  const [o_dealer_id_map, setDealerIdMap] = useState<Record<string, number>>({});
  const [is_loading, setLoading] = useState<boolean>(true);
  const [text_api_error, setApiError] = useState<string | null>(null);
  const [settings, setSettings] = useState<FleetSettings>(() => {
    const o_stored = loadStoredSettings();
    return o_initial_url.i_per_page
      ? { ...o_stored, itemsPerPage: o_initial_url.i_per_page }
      : o_stored;
  });
  const [activeTab, setActiveTab] = useState<NavTab>(o_initial_url.s_tab);
  const [searchQuery, setSearchQuery] = useState(o_initial_url.text_search);
  const [appliedSearch, setAppliedSearch] = useState(o_initial_url.text_search);
  const [filters, setFilters] = useState<ActiveFilters>(o_initial_url.o_filters);
  const [appliedFilters, setAppliedFilters] = useState<ActiveFilters>(o_initial_url.o_filters);
  const [currentPage, setCurrentPage] = useState(o_initial_url.i_page);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'inspect'>('add');
  const [selectedCar, setSelectedCar] = useState<ChassisCar | null>(null);

  // Toast with undo support for remove action
  const [toast, setToast] = useState<{
    message: string;
    removedCar?: ChassisCar;
  } | null>(null);

  // Load real fleet data from Laravel backend API
  useEffect(() => {
    let is_active = true;
    fetchBackendFleetData()
      .then((o_data) => {
        if (!is_active) return;
        setCars(o_data.a_cars);
        setDealers(o_data.a_dealers);
        setManufacturers(o_data.a_manufacturers.map((o_m) => o_m.key));
        setManufacturersInfo(o_data.a_manufacturers);
        setMfrIdMap(o_data.o_manufacturer_id_by_key);
        setDealerIdMap(o_data.o_dealer_id_by_key);
        setCarsLoading(true);
        setMetaReady(true);
      })
      .catch((e_err: unknown) => {
        if (!is_active) return;
        setApiError(e_err instanceof Error ? e_err.message : 'Failed to load backend data.');
      })
      .finally(() => {
        if (is_active) setLoading(false);
      });
    return () => {
      is_active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  // Sync URL address bar whenever tab, applied filters, search, page, or per-page changes
  useEffect(() => {
    writeUrlState({
      s_tab: activeTab,
      o_filters: appliedFilters,
      text_search: appliedSearch,
      i_page: currentPage,
      i_per_page: settings.itemsPerPage || 6,
    });
  }, [activeTab, appliedFilters, appliedSearch, currentPage, settings.itemsPerPage]);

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

  // Auto-dismiss toast after 5s
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Pagination math (server-side)
  const itemsPerPage = settings.itemsPerPage || 6;

  // Fetch server-side filtered & paginated cars whenever applied filters/search/page/perPage change
  useEffect(() => {
    if (!is_meta_ready) return;
    let is_active = true;
    fetchBackendCarsPage({
      a_manufacturers: appliedFilters.manufacturers,
      s_dealer_id: appliedFilters.dealerId,
      a_body_sizes: appliedFilters.bodySizes,
      a_paints: appliedFilters.paints,
      a_fuels: appliedFilters.fuels,
      text_search: appliedSearch,
      i_page: currentPage,
      i_per_page: itemsPerPage,
      o_manufacturer_id_by_key: o_mfr_id_map,
      o_dealer_id_by_key: o_dealer_id_map,
    })
      .then((o_page) => {
        if (!is_active) return;
        setPageCars(o_page.a_cars);
        setTotalPages(Math.max(1, o_page.i_last_page));
        setTotalFiltered(o_page.i_total);
        setApiError(null);
      })
      .catch((e_err: unknown) => {
        if (!is_active) return;
        setApiError(e_err instanceof Error ? e_err.message : 'Failed to load filtered cars.');
      })
      .finally(() => {
        if (is_active) setCarsLoading(false);
      });
    return () => {
      is_active = false;
    };
  }, [
    is_meta_ready,
    appliedFilters,
    appliedSearch,
    currentPage,
    itemsPerPage,
    o_mfr_id_map,
    o_dealer_id_map,
    i_refresh_tick,
  ]);

  const is_filters_dirty = useMemo(
    () =>
      JSON.stringify(filters) !== JSON.stringify(appliedFilters) ||
      searchQuery.trim() !== appliedSearch.trim(),
    [filters, appliedFilters, searchQuery, appliedSearch],
  );

  const handleApplyFilters = () => {
    setCarsLoading(true);
    setAppliedFilters(filters);
    setAppliedSearch(searchQuery);
    setCurrentPage(1);
    setRefreshTick((i_prev) => i_prev + 1);
  };

  const totalPages = i_total_pages;
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCars = a_page_cars;

  // Filter Handlers (update draft state only; backend request fires on APPLY FILTERS)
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
    setRefreshTick((i_prev) => i_prev + 1);
  };

  // Update draft search input (applied when user clicks APPLY FILTERS or presses Enter)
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
      if (modalMode === 'edit' && savedCar.backendId) {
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
      setRefreshTick((i_prev) => i_prev + 1);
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
      setRefreshTick((i_prev) => i_prev + 1);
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
    if (!toast?.removedCar) return;
    const restored = toast.removedCar;
    setCars((prev) => [restored, ...prev]);
    setToast({
      message: `Restored Chassis #${restored.chassisNumber} to registry.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Heritage Masthead & Racing-Striped Navigation */}
      <HeaderNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        dealerCount={dealers.length}
        totalChassisStock={cars.length}
        settings={settings}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-8 pt-4 pb-8">
        {text_api_error && (
          <div className="mb-4 px-4 py-3 rounded-[4px] bg-[#FCEAEA] border border-[#D48A8A] text-[14px] font-bold text-[#8E2424]">
            {text_api_error}
          </div>
        )}
        {activeTab === 'ALL_CARS' && (
          <>
            <FilterPanel
              filters={filters}
              dealers={dealers}
              manufacturers={manufacturers}
              searchQuery={searchQuery}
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
                  Adjust or reset your manufacturer, paint work, or fuel propulsion filters, or register a new chassis into the logbook.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="btn-brass h-9 px-4 rounded-[4px] text-[13px] font-extrabold tracking-wider text-[#221B11] uppercase inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>RESET ALL FILTERS</span>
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

        {activeTab === 'MANUFACTURERS' && (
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

        {activeTab === 'DEALERS' && (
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

        {activeTab === 'SETTINGS' && <SettingsView />}
      </main>

      {/* Add / Edit / Inspect Chassis Modal */}
      {modalOpen && (
        <CarModal
          key={`${modalMode}-${selectedCar?.id ?? 'new'}`}
          isOpen={modalOpen}
        mode={modalMode}
        car={selectedCar}
        dealers={dealers}
        manufacturers={a_manufacturers_info}
        defaultStatus={settings.defaultStatus}
        distanceUnit={settings.distanceUnit}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCar}
          onSwitchToEdit={() => setModalMode('edit')}
        />
      )}

      {/* Heritage Feedback Toast with Undo */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-md bg-[#1C242B] text-[#FBF7EC] border border-[#8E7A55] rounded-[5px] shadow-xl px-4 py-3 flex items-center gap-3"
        >
          <span className="text-[13.5px] font-bold tracking-wide">
            {toast.message}
          </span>
          {toast.removedCar && (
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
