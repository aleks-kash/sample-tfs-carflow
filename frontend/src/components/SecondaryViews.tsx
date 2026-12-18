import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  MapPin,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import {
  createDealer,
  createManufacturer,
  fetchAllReferences,
  type ReferenceCity,
  type ReferenceCountry,
  updateDealer,
  updateManufacturer,
} from '../api/referenceApi';
import {
  ChassisCar,
  DealerLocation,
  ManufacturerInfo,
  ManufacturerKey,
} from '../types/fleet';
import { MANUFACTURERS } from '../data/fleetData';
import { MarqueBadge } from './HeritageIcons';
import { ReferenceCatalogManager } from './ReferenceCatalogManager';

/* ===================== MANUFACTURERS VIEW ===================== */
export function ManufacturersView({
  cars,
  manufacturers,
  manufacturerIdMap,
  onManufacturerCreated,
  onManufacturerUpdated,
  onSelectMarque,
}: {
  cars: ChassisCar[];
  manufacturers?: ManufacturerInfo[];
  manufacturerIdMap?: Record<string, number>;
  onManufacturerCreated?: (o_payload: { k_manufacturer: number; o_next: ManufacturerInfo }) => void;
  onManufacturerUpdated?: (o_payload: { s_old_key: string; o_next: ManufacturerInfo }) => void;
  onSelectMarque: (marque: ManufacturerKey) => void;
}) {
  const a_list = manufacturers && manufacturers.length > 0 ? manufacturers : MANUFACTURERS;
  const [a_countries, setCountries] = useState<ReferenceCountry[]>([]);
  const [is_adding, setAdding] = useState<boolean>(false);
  const [text_new_name, setNewName] = useState<string>('');
  const [k_new_country, setNewCountry] = useState<number>(0);
  const [s_editing_key, setEditingKey] = useState<string | null>(null);
  const [text_edit_name, setEditName] = useState<string>('');
  const [k_edit_country, setEditCountry] = useState<number>(0);
  const [text_error, setError] = useState<string | null>(null);
  const [is_saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    let is_active = true;
    fetchAllReferences()
      .then((o_data) => {
        if (!is_active) return;
        setCountries(o_data.a_countries);
        if (o_data.a_countries[0]) setNewCountry(o_data.a_countries[0].k_country);
      })
      .catch(() => {
        // Ignore if countries fail to preload
      });
    return () => {
      is_active = false;
    };
  }, []);

  const handleCreate = async (o_e: React.FormEvent): Promise<void> => {
    o_e.preventDefault();
    if (!text_new_name.trim() || !k_new_country) return;
    setSaving(true);
    setError(null);
    try {
      const o_created = await createManufacturer(k_new_country, text_new_name.trim());
      const text_country_name =
        o_created.o_country?.text_name ??
        a_countries.find((o_c) => o_c.k_country === k_new_country)?.text_name ??
        'Global';
      onManufacturerCreated?.({
        k_manufacturer: o_created.k_manufacturer,
        o_next: {
          key: o_created.text_name.toUpperCase(),
          name: o_created.text_name,
          origin: text_country_name,
          founded: 2026,
          liveryPrimary: '#1A5634',
          liverySecondary: '#D6632A',
          specialty: `${text_country_name} Automotive Division`,
        },
      });
      setNewName('');
      setAdding(false);
    } catch (e_err: unknown) {
      setError(e_err instanceof Error ? e_err.message : 'Failed to create manufacturer.');
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (o_m: ManufacturerInfo): void => {
    setError(null);
    setEditingKey(o_m.key);
    setEditName(o_m.name);
    const o_matched_country = a_countries.find(
      (o_c) => o_c.text_name.toLowerCase() === o_m.origin.toLowerCase(),
    );
    setEditCountry(o_matched_country?.k_country ?? a_countries[0]?.k_country ?? 0);
  };

  const handleSave = async (o_m: ManufacturerInfo): Promise<void> => {
    const k_manufacturer = manufacturerIdMap?.[o_m.key];
    if (!k_manufacturer || !text_edit_name.trim() || !k_edit_country) return;
    setSaving(true);
    setError(null);
    try {
      const o_updated = await updateManufacturer(k_manufacturer, k_edit_country, text_edit_name.trim());
      const text_country_name =
        o_updated.o_country?.text_name ??
        a_countries.find((o_c) => o_c.k_country === k_edit_country)?.text_name ??
        o_m.origin;
      onManufacturerUpdated?.({
        s_old_key: o_m.key,
        o_next: {
          ...o_m,
          key: o_updated.text_name.toUpperCase(),
          name: o_updated.text_name,
          origin: text_country_name,
          specialty: `${text_country_name} Automotive Division`,
        },
      });
      setEditingKey(null);
    } catch (e_err: unknown) {
      setError(e_err instanceof Error ? e_err.message : 'Failed to update manufacturer.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] font-bold tracking-wider text-[#5B5242] uppercase">
          {a_list.length} REGISTERED MANUFACTURERS · CLICK ANY CARD TO EDIT
        </p>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setAdding((is_prev) => !is_prev);
          }}
          className="btn-terracotta h-9 px-3.5 rounded-[4px] text-[#FBF7EC] text-[12.5px] font-extrabold tracking-wider uppercase inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.8]" />
          <span>ADD MANUFACTURER</span>
        </button>
      </div>

      {is_adding && (
        <form
          onSubmit={handleCreate}
          className="heritage-filter-plate rounded-[6px] p-4 flex flex-wrap items-center gap-2.5"
        >
          <input
            type="text"
            value={text_new_name}
            onChange={(o_e) => setNewName(o_e.target.value)}
            placeholder="MANUFACTURER NAME (e.g. Porsche)..."
            required
            className="flex-1 min-w-[200px] h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13.5px] font-bold text-[#1C2126]"
          />
          <select
            value={k_new_country}
            onChange={(o_e) => setNewCountry(Number(o_e.target.value))}
            aria-label="Country of origin"
            className="h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-bold text-[#1C2126]"
          >
            {a_countries.map((o_c) => (
              <option key={o_c.k_country} value={o_c.k_country}>
                {o_c.text_name} ({o_c.s_code})
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={is_saving}
            className="h-9 px-4 rounded-[4px] bg-[#1A5634] hover:bg-[#144429] text-[#FBF7EC] text-[12.5px] font-extrabold uppercase inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{is_saving ? 'SAVING...' : 'CREATE'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdding(false)}
            className="h-9 px-3 rounded-[4px] bg-[#E7DEC8] text-[#2E271E] text-[12.5px] font-bold uppercase cursor-pointer"
          >
            CANCEL
          </button>
        </form>
      )}

      {text_error && (
        <div className="px-4 py-2.5 rounded-[4px] bg-[#FCEAEA] border border-[#D48A8A] text-[13px] font-bold text-[#8E2424]">
          {text_error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {a_list.map((m) => {
          const marqueCars = cars.filter((c) => c.manufacturer === m.key);
          const evCount = marqueCars.filter(
            (c) => c.fuel === 'ELECTRIC' || c.fuel === 'HYBRID',
          ).length;
          const is_editing = s_editing_key === m.key;

          return (
            <article
              key={m.key}
              onClick={() => {
                if (!is_editing) handleStartEdit(m);
              }}
              className={`heritage-card relative rounded-[6px] p-5 flex flex-col justify-between ${
                is_editing ? 'ring-2 ring-[#1A5634]' : 'cursor-pointer'
              }`}
              title={is_editing ? undefined : `Click to edit ${m.name}`}
            >
              <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
              <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
              <span className="brass-rivet absolute bottom-2 left-2" aria-hidden="true" />
              <span className="brass-rivet absolute bottom-2 right-2" aria-hidden="true" />

              <div>
                {is_editing ? (
                  <div
                    className="space-y-2.5"
                    onClick={(o_e) => o_e.stopPropagation()}
                  >
                    <p className="text-[11px] font-extrabold tracking-wider text-[#1A5634] uppercase">
                      EDIT MANUFACTURER
                    </p>
                    <input
                      type="text"
                      value={text_edit_name}
                      onChange={(o_e) => setEditName(o_e.target.value)}
                      className="w-full h-9 px-3 bg-white border border-[#1A5634] rounded-[4px] text-[14px] font-bold text-[#1C2126]"
                    />
                    <select
                      value={k_edit_country}
                      onChange={(o_e) => setEditCountry(Number(o_e.target.value))}
                      className="w-full h-9 px-2.5 bg-white border border-[#C7B998] rounded-[4px] text-[13px] font-bold text-[#1C2126]"
                    >
                      {a_countries.map((o_c) => (
                        <option key={o_c.k_country} value={o_c.k_country}>
                          {o_c.text_name} ({o_c.s_code})
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={is_saving}
                        onClick={() => handleSave(m)}
                        className="h-8 px-3 rounded-[4px] bg-[#1A5634] text-[#FBF7EC] text-[12px] font-extrabold uppercase inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{is_saving ? 'SAVING...' : 'SAVE'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingKey(null)}
                        className="h-8 px-2.5 rounded-[4px] bg-[#E7DEC8] text-[#2E271E] text-[12px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>CANCEL</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <MarqueBadge manufacturer={m.key} className="w-7 h-7" />
                        <div>
                          <h2 className="text-[20px] font-extrabold text-[#1C2126] uppercase leading-none">
                            {m.name}
                          </h2>
                          <p className="text-[12px] font-bold tracking-wider text-[#625746] uppercase mt-0.5">
                            {m.origin}
                          </p>
                        </div>
                      </div>
                      <Pencil className="w-3.5 h-3.5 text-[#8A7D65] shrink-0" aria-hidden="true" />
                    </div>
                  </>
                )}

                <div className="mt-4 pt-3 border-t border-[#DED3B7] grid grid-cols-2 gap-3 text-[13px]">
                  <div>
                    <span className="block text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
                      REGISTERED UNITS
                    </span>
                    <span className="text-[22px] font-extrabold text-[#1C2126] tabular-nums">
                      {marqueCars.length}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold tracking-wider text-[#6A5F4D] uppercase">
                      EV / HYBRID SPEC
                    </span>
                    <span className="text-[22px] font-extrabold text-[#1B5836] tabular-nums">
                      {evCount}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={(o_e) => {
                  o_e.stopPropagation();
                  onSelectMarque(m.key);
                }}
                className="btn-brass mt-4 w-full h-9 rounded-[4px] text-[13px] font-extrabold tracking-[0.07em] text-[#241D12] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>VIEW {m.key} INVENTORY</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function mapCodeToRegion(s_code: string): DealerLocation['region'] {
  const s_upper = s_code.toUpperCase();
  if (s_upper === 'US' || s_upper === 'CA') return 'North America';
  if (s_upper === 'JP' || s_upper === 'KR') return 'Asia-Pacific';
  return 'Europe';
}

/* ===================== DEALER NETWORK VIEW ===================== */
export function DealerNetworkView({
  dealers,
  dealerIdMap,
  cars,
  onDealerCreated,
  onDealerUpdated,
  onSelectDealer,
}: {
  dealers: DealerLocation[];
  dealerIdMap?: Record<string, number>;
  cars: ChassisCar[];
  onDealerCreated?: (o_payload: { k_dealer: number; o_next: DealerLocation }) => void;
  onDealerUpdated?: (o_next: DealerLocation) => void;
  onSelectDealer: (dealerId: string) => void;
}) {
  const [regionFilter, setRegionFilter] = useState<'ALL' | DealerLocation['region']>('ALL');
  const [a_cities, setCities] = useState<ReferenceCity[]>([]);
  const [is_adding, setAdding] = useState<boolean>(false);
  const [text_new_name, setNewName] = useState<string>('');
  const [k_new_city, setNewCity] = useState<number>(0);
  const [i_new_employees, setNewEmployees] = useState<number>(25);
  const [s_editing_id, setEditingId] = useState<string | null>(null);
  const [text_edit_name, setEditName] = useState<string>('');
  const [k_edit_city, setEditCity] = useState<number>(0);
  const [i_edit_employees, setEditEmployees] = useState<number>(25);
  const [text_error, setError] = useState<string | null>(null);
  const [is_saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    let is_active = true;
    fetchAllReferences()
      .then((o_data) => {
        if (!is_active) return;
        setCities(o_data.a_cities);
        if (o_data.a_cities[0]) setNewCity(o_data.a_cities[0].k_city);
      })
      .catch(() => {
        // Ignore if cities fail to preload
      });
    return () => {
      is_active = false;
    };
  }, []);

  const handleCreate = async (o_e: React.FormEvent): Promise<void> => {
    o_e.preventDefault();
    if (!text_new_name.trim() || !k_new_city) return;
    setSaving(true);
    setError(null);
    try {
      const o_created = await createDealer(k_new_city, text_new_name.trim(), i_new_employees);
      const o_city = o_created.o_city ?? a_cities.find((o_c) => o_c.k_city === k_new_city);
      const s_code = o_city?.o_country?.s_code ?? 'EU';
      const text_city_name = o_city?.text_name ?? 'UNKNOWN';
      onDealerCreated?.({
        k_dealer: o_created.k_dealer,
        o_next: {
          id: `dealer-${o_created.k_dealer}`,
          name: o_created.text_name.toUpperCase(),
          city: `${text_city_name.toUpperCase()}, ${s_code}`,
          countryCode: s_code,
          region: mapCodeToRegion(s_code),
          capacity: Math.max(20, o_created.i_employees * 2),
          baseStock: o_created.i_cars_count ?? 0,
          leadName: `${o_created.i_employees} Staff`,
          auditGrade: 'A',
          established: 2026,
        },
      });
      setNewName('');
      setNewEmployees(25);
      setAdding(false);
    } catch (e_err: unknown) {
      setError(e_err instanceof Error ? e_err.message : 'Failed to create dealer.');
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (o_d: DealerLocation): void => {
    setError(null);
    setEditingId(o_d.id);
    setEditName(o_d.name);
    const i_parsed_staff = Number.parseInt(o_d.leadName, 10);
    setEditEmployees(Number.isNaN(i_parsed_staff) ? 25 : i_parsed_staff);
    const text_city_prefix = o_d.city.split(',')[0].trim().toLowerCase();
    const o_matched_city = a_cities.find(
      (o_c) => o_c.text_name.toLowerCase() === text_city_prefix,
    );
    setEditCity(o_matched_city?.k_city ?? a_cities[0]?.k_city ?? 0);
  };

  const handleSaveEdit = async (o_d: DealerLocation): Promise<void> => {
    const k_dealer = dealerIdMap?.[o_d.id];
    if (!k_dealer || !text_edit_name.trim() || !k_edit_city) return;
    setSaving(true);
    setError(null);
    try {
      const o_updated = await updateDealer(k_dealer, k_edit_city, text_edit_name.trim(), i_edit_employees);
      const o_city = o_updated.o_city ?? a_cities.find((o_c) => o_c.k_city === k_edit_city);
      const s_code = o_city?.o_country?.s_code ?? o_d.countryCode;
      const text_city_name = o_city?.text_name ?? o_d.city.split(',')[0].trim();
      onDealerUpdated?.({
        ...o_d,
        name: o_updated.text_name.toUpperCase(),
        city: `${text_city_name.toUpperCase()}, ${s_code}`,
        countryCode: s_code,
        region: mapCodeToRegion(s_code),
        capacity: Math.max(20, o_updated.i_employees * 2),
        leadName: `${o_updated.i_employees} Staff`,
      });
      setEditingId(null);
    } catch (e_err: unknown) {
      setError(e_err instanceof Error ? e_err.message : 'Failed to update dealer.');
    } finally {
      setSaving(false);
    }
  };

  const visibleDealers =
    regionFilter === 'ALL'
      ? dealers
      : dealers.filter((d) => d.region === regionFilter);

  return (
    <div className="space-y-4">
      {/* Region Selector Bar + Add Dealer */}
      <div className="heritage-filter-plate relative rounded-[6px] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
        <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />

        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#1B5836]" />
          <span className="text-[13px] font-extrabold tracking-[0.1em] text-[#352F26] uppercase">
            PADDOCK DEALER NETWORK ({visibleDealers.length} ACTIVE DEPOTS) · CLICK CARD TO EDIT
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'Europe', 'North America', 'Asia-Pacific'] as const).map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-3 py-1 rounded-[3px] text-[12px] font-extrabold tracking-wider uppercase cursor-pointer transition-colors ${
                  regionFilter === region
                    ? 'bg-[#1A5634] text-[#FBF7EC]'
                    : 'bg-[#E8DFC8] text-[#3C352A] hover:bg-[#DDD1B5]'
                }`}
              >
                {region === 'ALL' ? 'ALL REGIONS' : region}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setError(null);
              setAdding((is_prev) => !is_prev);
            }}
            className="btn-terracotta h-8 px-3 rounded-[4px] text-[#FBF7EC] text-[12px] font-extrabold tracking-wider uppercase inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
            <span>ADD DEALER</span>
          </button>
        </div>
      </div>

      {is_adding && (
        <form
          onSubmit={handleCreate}
          className="heritage-filter-plate rounded-[6px] p-4 flex flex-wrap items-center gap-2.5"
        >
          <input
            type="text"
            value={text_new_name}
            onChange={(o_e) => setNewName(o_e.target.value)}
            placeholder="DEALER NAME (e.g. Milan Auto Hub)..."
            required
            className="flex-1 min-w-[200px] h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13.5px] font-bold text-[#1C2126]"
          />
          <select
            value={k_new_city}
            onChange={(o_e) => setNewCity(Number(o_e.target.value))}
            aria-label="Dealer city"
            className="h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-bold text-[#1C2126]"
          >
            {a_cities.map((o_c) => (
              <option key={o_c.k_city} value={o_c.k_city}>
                {o_c.text_name} ({o_c.o_country?.s_code ?? ''})
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            max={100000}
            value={i_new_employees}
            onChange={(o_e) => setNewEmployees(Number(o_e.target.value))}
            aria-label="Employees count"
            className="w-28 h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-bold text-[#1C2126]"
          />
          <button
            type="submit"
            disabled={is_saving}
            className="h-9 px-4 rounded-[4px] bg-[#1A5634] hover:bg-[#144429] text-[#FBF7EC] text-[12.5px] font-extrabold uppercase inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{is_saving ? 'SAVING...' : 'CREATE'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdding(false)}
            className="h-9 px-3 rounded-[4px] bg-[#E7DEC8] text-[#2E271E] text-[12.5px] font-bold uppercase cursor-pointer"
          >
            CANCEL
          </button>
        </form>
      )}

      {text_error && (
        <div className="px-4 py-2.5 rounded-[4px] bg-[#FCEAEA] border border-[#D48A8A] text-[13px] font-bold text-[#8E2424]">
          {text_error}
        </div>
      )}

      {/* Dealer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleDealers.map((dealer) => {
          const liveLogged = cars.filter((c) => c.dealerId === dealer.id).length;
          const is_editing = s_editing_id === dealer.id;

          return (
            <article
              key={dealer.id}
              onClick={() => {
                if (!is_editing) handleStartEdit(dealer);
              }}
              className={`heritage-card relative rounded-[6px] p-4 flex flex-col justify-between ${
                is_editing ? 'ring-2 ring-[#1A5634]' : 'cursor-pointer'
              }`}
              title={is_editing ? undefined : `Click to edit ${dealer.name}`}
            >
              <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
              <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />

              <div>
                {is_editing ? (
                  <div className="space-y-2" onClick={(o_e) => o_e.stopPropagation()}>
                    <p className="text-[11px] font-extrabold tracking-wider text-[#1A5634] uppercase">
                      EDIT DEALER
                    </p>
                    <div>
                      <label className="block text-[10.5px] font-extrabold tracking-wider text-[#5C5343] uppercase mb-0.5">
                        DEALER NAME
                      </label>
                      <input
                        type="text"
                        value={text_edit_name}
                        onChange={(o_e) => setEditName(o_e.target.value)}
                        className="w-full h-8 px-2.5 bg-white border border-[#1A5634] rounded-[4px] text-[13.5px] font-bold text-[#1C2126]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10.5px] font-extrabold tracking-wider text-[#5C5343] uppercase mb-0.5">
                          CITY
                        </label>
                        <select
                          value={k_edit_city}
                          onChange={(o_e) => setEditCity(Number(o_e.target.value))}
                          className="w-full h-8 px-2 bg-white border border-[#C7B998] rounded-[4px] text-[12.5px] font-bold text-[#1C2126]"
                        >
                          {a_cities.map((o_c) => (
                            <option key={o_c.k_city} value={o_c.k_city}>
                              {o_c.text_name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10.5px] font-extrabold tracking-wider text-[#5C5343] uppercase mb-0.5">
                          EMPLOYEES
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100000}
                          value={i_edit_employees}
                          onChange={(o_e) => setEditEmployees(Number(o_e.target.value))}
                          placeholder="Employees"
                          className="w-full h-8 px-2 bg-white border border-[#C7B998] rounded-[4px] text-[12.5px] font-bold text-[#1C2126]"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={is_saving}
                        onClick={() => handleSaveEdit(dealer)}
                        className="h-7 px-2.5 rounded-[3px] bg-[#1A5634] text-[#FBF7EC] text-[11.5px] font-extrabold uppercase inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{is_saving ? 'SAVING...' : 'SAVE'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="h-7 px-2 rounded-[3px] bg-[#E7DEC8] text-[#2E271E] text-[11.5px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>CANCEL</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2 pl-1">
                    <div>
                      <h3 className="text-[18px] font-extrabold text-[#1C2126] uppercase leading-tight">
                        {dealer.name}
                      </h3>
                      <p className="text-[12.5px] font-bold tracking-wider text-[#5F5545] uppercase">
                        {dealer.city} · {dealer.region}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Pencil className="w-3.5 h-3.5 text-[#8A7D65]" aria-hidden="true" />
                    </div>
                  </div>
                )}

                <div className="mt-3 space-y-1.5 text-[13px] pl-1">
                  <div className="flex justify-between font-bold text-[#4B4336]">
                    <span>EMPLOYEES: {dealer.leadName.toUpperCase()}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-[#DED3B7] flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#5D5343] uppercase tabular-nums">
                  {liveLogged} CATALOG CHASSIS LISTED
                </span>
                <button
                  type="button"
                  onClick={(o_e) => {
                    o_e.stopPropagation();
                    onSelectDealer(dealer.id);
                  }}
                  className="btn-brass h-7 px-3 rounded-[3px] text-[12px] font-extrabold tracking-wider text-[#231C11] uppercase cursor-pointer"
                >
                  FILTER STOCK
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* ===================== SETTINGS VIEW ===================== */
export function SettingsView() {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <ReferenceCatalogManager />
    </div>
  );
}
