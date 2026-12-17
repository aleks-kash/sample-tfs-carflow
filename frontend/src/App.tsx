import React, { useEffect, useMemo, useState } from 'react';
import { Plus, RotateCcw, Undo2 } from 'lucide-react';
import {
  BodySize,
  ChassisCar,
  DealerLocation,
  FleetSettings,
  FuelType,
  ManufacturerKey,
  NavTab,
  PaintKey,
} from './types/fleet';
import {
  createBackendCar,
  deleteBackendCar,
  fetchBackendFleetData,
  updateBackendCar,
} from './api/fleetApi';
import {
  DEALER_LOCATIONS,
  DEFAULT_SETTINGS,
  INITIAL_CARS,
} from './data/fleetData';
import { HeaderNav } from './components/HeaderNav';
import { ActiveFilters, FilterPanel } from './components/FilterPanel';
import { ChassisCard } from './components/ChassisCard';
import { PaginationFooter } from './components/PaginationFooter';
import { CarModal } from './components/CarModal';
import {
  DealerNetworkView,
  LogbookDashboardView,
  ManufacturersView,
  SettingsView,
} from './components/SecondaryViews';

const STORAGE_CARS_KEY = 'autonexus_fleet_cars_v1';
const STORAGE_SETTINGS_KEY = 'autonexus_fleet_settings_v1';

const EMPTY_FILTERS: ActiveFilters = {
  manufacturers: [],
  dealerId: 'ALL',
  bodySizes: [],
  paints: [],
  fuels: [],
};

function loadStoredCars(): ChassisCar[] {
  try {
    const raw = localStorage.getItem(STORAGE_CARS_KEY);
    if (!raw) return INITIAL_CARS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_CARS;
  } catch {
    return INITIAL_CARS;
  }
}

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
  const [cars, setCars] = useState<ChassisCar[]>([]);
  const [dealers, setDealers] = useState<DealerLocation[]>(DEALER_LOCATIONS);
  const [manufacturers, setManufacturers] = useState<ManufacturerKey[]>([]);
  const [o_mfr_id_map, setMfrIdMap] = useState<Record<string, number>>({});
  const [o_dealer_id_map, setDealerIdMap] = useState<Record<string, number>>({});
  const [is_loading, setLoading] = useState<boolean>(true);
  const [text_api_error, setApiError] = useState<string | null>(null);
  const [settings, setSettings] = useState<FleetSettings>(loadStoredSettings);
  const [activeTab, setActiveTab] = useState<NavTab>('ALL_CARS');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<ActiveFilters>(EMPTY_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);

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
    setLoading(true);
    setApiError(null);
    fetchBackendFleetData()
      .then((o_data) => {
        if (!is_active) return;
        setCars(o_data.a_cars);
        setDealers(o_data.a_dealers);
        setManufacturers(o_data.a_manufacturers.map((o_m) => o_m.key));
        setMfrIdMap(o_data.o_manufacturer_id_by_key);
        setDealerIdMap(o_data.o_dealer_id_by_key);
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

  // Auto-dismiss toast after 5s
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Filter + search pipeline
  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return cars.filter((car) => {
      if (
        filters.manufacturers.length > 0 &&
        !filters.manufacturers.includes(car.manufacturer)
      ) {
        return false;
      }

      if (filters.dealerId !== 'ALL' && car.dealerId !== filters.dealerId) {
        return false;
      }

      if (
        filters.bodySizes.length > 0 &&
        !filters.bodySizes.includes(car.bodySize)
      ) {
        return false;
      }

      if (filters.paints.length > 0 && !filters.paints.includes(car.paintKey)) {
        return false;
      }

      if (filters.fuels.length > 0 && !filters.fuels.includes(car.fuel)) {
        return false;
      }

      if (q) {
        const haystack = [
          car.chassisNumber,
          `#${car.chassisNumber}`,
          car.modelName,
          car.manufacturer,
          car.origin,
          car.paintLabel,
          car.paintKey,
          car.fuel,
          car.bodySize,
          car.dealerName,
          car.dealerCity,
          car.chassisId,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [cars, filters, searchQuery]);

  // Pagination math
  const itemsPerPage = settings.itemsPerPage || 6;
  const totalPages = Math.max(1, Math.ceil(filteredCars.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedCars = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredCars.slice(start, start + itemsPerPage);
  }, [filteredCars, safePage, itemsPerPage]);

  // Header aggregated stock metric (scales live with adds/removes around the 1,482 heritage figure)
  const totalFleetStock = 1458 + cars.length;

  // Filter Handlers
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
    setCurrentPage(1);
    setSearchQuery('');
    setFilters(EMPTY_FILTERS);
  };

  // Search immediately jumps to All Cars if user types while on another tab
  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setCurrentPage(1);
    if (q.trim() && activeTab !== 'ALL_CARS') {
      setActiveTab('ALL_CARS');
    }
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

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(cars, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `autonexus-fleet-logbook-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast({ message: `Exported ${cars.length} chassis records to JSON.` });
  };

  const handleResetFleet = () => {
    setCars(INITIAL_CARS);
    setSettings(DEFAULT_SETTINGS);
    setFilters(EMPTY_FILTERS);
    setSearchQuery('');
    setCurrentPage(1);
    setToast({ message: 'Restored default 24-car AutoNexus heritage registry.' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Heritage Masthead & Racing-Striped Navigation */}
      <HeaderNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onAddCarClick={openAddModal}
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
        {is_loading && (
          <div className="mb-4 px-4 py-3 rounded-[4px] bg-[#F3ECDA] border border-[#C9BC9D] text-[14px] font-bold tracking-wider text-[#4C4336] uppercase">
            LOADING FLEET DATA FROM BACKEND...
          </div>
        )}
        {activeTab === 'ALL_CARS' && (
          <>
            <FilterPanel
              filters={filters}
              dealers={dealers}
              manufacturers={manufacturers}
              onToggleManufacturer={handleToggleManufacturer}
              onDealerChange={handleDealerChange}
              onToggleBodySize={handleToggleBodySize}
              onTogglePaint={handleTogglePaint}
              onToggleFuel={handleToggleFuel}
              onRemoveChip={handleRemoveChip}
              onClearAll={handleClearAllFilters}
            />

            {/* Chassis Card Grid */}
            {paginatedCars.length > 0 ? (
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
              totalFilteredCount={filteredCars.length}
              itemsPerPage={itemsPerPage}
              onPageChange={(p) => {
                setCurrentPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onItemsPerPageChange={(count) => {
                setSettings((prev) => ({ ...prev, itemsPerPage: count }));
                setCurrentPage(1);
              }}
            />
          </>
        )}

        {activeTab === 'LOGBOOK' && (
          <LogbookDashboardView
            cars={cars}
            dealers={dealers}
            onJumpToCatalog={(preset) => {
              setFilters({
                ...EMPTY_FILTERS,
                fuels: preset?.fuel ? [preset.fuel] : [],
                manufacturers: preset?.manufacturer ? [preset.manufacturer] : [],
              });
              setCurrentPage(1);
              setActiveTab('ALL_CARS');
            }}
            onInspectCar={openInspectModal}
          />
        )}

        {activeTab === 'MANUFACTURERS' && (
          <ManufacturersView
            cars={cars}
            onSelectMarque={(marque) => {
              setFilters({ ...EMPTY_FILTERS, manufacturers: [marque] });
              setCurrentPage(1);
              setActiveTab('ALL_CARS');
            }}
          />
        )}

        {activeTab === 'DEALERS' && (
          <DealerNetworkView
            dealers={dealers}
            cars={cars}
            onSelectDealer={(dealerId) => {
              setFilters({ ...EMPTY_FILTERS, dealerId });
              setCurrentPage(1);
              setActiveTab('ALL_CARS');
            }}
          />
        )}

        {activeTab === 'SETTINGS' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={setSettings}
            onExportJson={handleExportJson}
            onResetFleet={handleResetFleet}
          />
        )}
      </main>

      {/* Add / Edit / Inspect Chassis Modal */}
      <CarModal
        isOpen={modalOpen}
        mode={modalMode}
        car={selectedCar}
        dealers={dealers}
        defaultStatus={settings.defaultStatus}
        distanceUnit={settings.distanceUnit}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCar}
        onSwitchToEdit={() => setModalMode('edit')}
      />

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
