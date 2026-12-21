import { useEffect, useState } from 'react';
import { Check, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { mapCodeToRegion } from '../api/mappers/carMapper';
import { fetchCities, type ReferenceCity } from '../api/citiesApi';
import { createDealer, deleteDealer, updateDealer } from '../api/dealersApi';
import type { ChassisCar, DealerLocation } from '../types/cars';

/* ===================== DEALER NETWORK VIEW ===================== */
export function DealerNetworkView({
  dealers,
  dealerIdMap,
  cars,
  onDealerCreated,
  onDealerUpdated,
  onDealerDeleted,
  onSelectDealer,
}: {
  dealers: DealerLocation[];
  dealerIdMap?: Record<string, number>;
  cars: ChassisCar[];
  onDealerCreated?: (o_payload: { k_dealer: number; o_next: DealerLocation }) => void;
  onDealerUpdated?: (o_next: DealerLocation) => void;
  onDealerDeleted?: (s_dealer_id: string) => void;
  onSelectDealer: (dealerId: string) => void;
}) {
  const [s_region_filter, setRegionFilter] = useState<'ALL' | DealerLocation['region']>('ALL');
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
    fetchCities()
      .then((a_data) => {
        if (!is_active) return;
        setCities(a_data);
        if (a_data[0]) setNewCity(a_data[0].k_city);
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

  const a_visible_dealers =
    s_region_filter === 'ALL'
      ? dealers
      : dealers.filter((o_d) => o_d.region === s_region_filter);

  return (
    <div className="space-y-4">
      {/* Region Selector Bar + Add Dealer */}
      <div className="heritage-filter-plate relative rounded-[6px] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
        <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />

        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#1B5836]" />
          <span className="text-[13px] font-extrabold tracking-[0.1em] text-[#352F26] uppercase">
            PADDOCK DEALER NETWORK ({a_visible_dealers.length} ACTIVE DEPOTS) · CLICK CARD TO EDIT
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'Europe', 'North America', 'Asia-Pacific'] as const).map((s_region) => (
              <button
                key={s_region}
                type="button"
                onClick={() => setRegionFilter(s_region)}
                className={`px-3 py-1 rounded-[3px] text-[12px] font-extrabold tracking-wider uppercase cursor-pointer transition-colors ${
                  s_region_filter === s_region
                    ? 'bg-[#1A5634] text-[#FBF7EC]'
                    : 'bg-[#E8DFC8] text-[#3C352A] hover:bg-[#DDD1B5]'
                }`}
              >
                {s_region === 'ALL' ? 'ALL REGIONS' : s_region}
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
        {a_visible_dealers.map((o_dealer) => {
          const i_live_logged = cars.filter((o_c) => o_c.dealerId === o_dealer.id).length;
          const is_editing = s_editing_id === o_dealer.id;

          return (
            <article
              key={o_dealer.id}
              onClick={() => {
                if (!is_editing) handleStartEdit(o_dealer);
              }}
              className={`heritage-card relative rounded-[6px] p-4 flex flex-col justify-between ${
                is_editing ? 'ring-2 ring-[#1A5634]' : 'cursor-pointer'
              }`}
              title={is_editing ? undefined : `Click to edit ${o_dealer.name}`}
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
                        onClick={() => handleSaveEdit(o_dealer)}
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
                      <button
                        type="button"
                        disabled={is_saving}
                        onClick={async () => {
                          const k_dealer = dealerIdMap?.[o_dealer.id];
                          if (!k_dealer) return;
                          setSaving(true);
                          setError(null);
                          try {
                            await deleteDealer(k_dealer);
                            setEditingId(null);
                            onDealerDeleted?.(o_dealer.id);
                          } catch (e_err: unknown) {
                            setError(
                              e_err instanceof Error ? e_err.message : 'Failed to delete dealer.',
                            );
                          } finally {
                            setSaving(false);
                          }
                        }}
                        className="btn-terracotta ml-auto h-7 px-2.5 rounded-[3px] text-[#FBF7EC] text-[11.5px] font-extrabold uppercase inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>DELETE</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2 pl-1">
                    <div>
                      <h3 className="text-[18px] font-extrabold text-[#1C2126] uppercase leading-tight">
                        {o_dealer.name}
                      </h3>
                      <p className="text-[12.5px] font-bold tracking-wider text-[#5F5545] uppercase">
                        {o_dealer.city} · {o_dealer.region}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Pencil className="w-3.5 h-3.5 text-[#8A7D65]" aria-hidden="true" />
                    </div>
                  </div>
                )}

                <div className="mt-3 space-y-1.5 text-[13px] pl-1">
                  <div className="flex justify-between font-bold text-[#4B4336]">
                    <span>EMPLOYEES: {o_dealer.leadName.toUpperCase()}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-[#DED3B7] flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#5D5343] uppercase tabular-nums">
                  {i_live_logged} CATALOG CHASSIS LISTED
                </span>
                <button
                  type="button"
                  onClick={(o_e) => {
                    o_e.stopPropagation();
                    onSelectDealer(o_dealer.id);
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

