import { useEffect, useState } from 'react';
import { Check, Database, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  createCarModel,
  deleteCarModel,
  type ReferenceCarModel,
  updateCarModel,
} from '../api/carModelsApi';
import { createCity, deleteCity, type ReferenceCity, updateCity } from '../api/citiesApi';
import {
  createCountry,
  deleteCountry,
  type ReferenceCountry,
  updateCountry,
} from '../api/countriesApi';
import type { ReferenceManufacturer } from '../api/manufacturersApi';
import { fetchAllReferences } from '../api/referenceApi';

type ReferenceTab = 'COUNTRIES' | 'CITIES' | 'CAR_MODELS';

/**
 * Interactive CRUD manager for Countries, Cities, and Car Models mounted inside Settings.
 *
 * @returns Rendered reference catalog manager card.
 */
export function ReferenceCatalogManager() {
  const [s_tab, setTab] = useState<ReferenceTab>('COUNTRIES');
  const [a_countries, setCountries] = useState<ReferenceCountry[]>([]);
  const [a_cities, setCities] = useState<ReferenceCity[]>([]);
  const [a_manufacturers, setManufacturers] = useState<ReferenceManufacturer[]>([]);
  const [a_car_models, setCarModels] = useState<ReferenceCarModel[]>([]);
  const [is_loading, setLoading] = useState<boolean>(true);
  const [text_error, setError] = useState<string | null>(null);
  const [text_notice, setNotice] = useState<string | null>(null);

  // Create form state
  const [text_new_name, setNewName] = useState<string>('');
  const [s_new_code, setNewCode] = useState<string>('');
  const [k_new_country, setNewCountry] = useState<number>(0);
  const [k_new_manufacturer, setNewManufacturer] = useState<number>(0);

  // Inline edit state
  const [k_editing_id, setEditingId] = useState<number | null>(null);
  const [text_edit_name, setEditName] = useState<string>('');
  const [s_edit_code, setEditCode] = useState<string>('');
  const [k_edit_parent, setEditParent] = useState<number>(0);

  useEffect(() => {
    let is_active = true;
    fetchAllReferences()
      .then((o_data) => {
        if (!is_active) return;
        setCountries(o_data.a_countries);
        setCities(o_data.a_cities);
        setManufacturers(o_data.a_manufacturers);
        setCarModels(o_data.a_car_models);
        if (o_data.a_countries[0]) setNewCountry(o_data.a_countries[0].k_country);
        if (o_data.a_manufacturers[0]) setNewManufacturer(o_data.a_manufacturers[0].k_manufacturer);
      })
      .catch((e_err: unknown) => {
        if (is_active) {
          setError(e_err instanceof Error ? e_err.message : 'Failed to load reference catalogs.');
        }
      })
      .finally(() => {
        if (is_active) setLoading(false);
      });
    return () => {
      is_active = false;
    };
  }, []);

  const handleTabSwitch = (s_next: ReferenceTab): void => {
    setTab(s_next);
    setEditingId(null);
    setError(null);
    setNotice(null);
    setNewName('');
    setNewCode('');
  };

  const handleCreate = async (o_event: React.FormEvent): Promise<void> => {
    o_event.preventDefault();
    setError(null);
    setNotice(null);
    const text_trimmed = text_new_name.trim();
    if (!text_trimmed) return;

    try {
      if (s_tab === 'COUNTRIES') {
        const o_created = await createCountry(text_trimmed, s_new_code.trim().toUpperCase());
        setCountries((a_prev) => [...a_prev, o_created].sort((a, b) => a.text_name.localeCompare(b.text_name)));
        setNotice(`Added country "${o_created.text_name}".`);
      } else if (s_tab === 'CITIES') {
        const o_created = await createCity(k_new_country, text_trimmed);
        setCities((a_prev) => [...a_prev, o_created].sort((a, b) => a.text_name.localeCompare(b.text_name)));
        setNotice(`Added city "${o_created.text_name}".`);
      } else {
        const o_created = await createCarModel(k_new_manufacturer, text_trimmed);
        setCarModels((a_prev) => [...a_prev, o_created].sort((a, b) => a.text_name.localeCompare(b.text_name)));
        setNotice(`Added car model "${o_created.text_name}".`);
      }
      setNewName('');
      setNewCode('');
    } catch (e_err: unknown) {
      setError(e_err instanceof Error ? e_err.message : 'Failed to create record.');
    }
  };

  const handleSaveEdit = async (): Promise<void> => {
    if (k_editing_id === null) return;
    setError(null);
    setNotice(null);
    const text_trimmed = text_edit_name.trim();
    if (!text_trimmed) return;

    try {
      if (s_tab === 'COUNTRIES') {
        const o_updated = await updateCountry(k_editing_id, text_trimmed, s_edit_code.trim().toUpperCase());
        setCountries((a_prev) => a_prev.map((o_c) => (o_c.k_country === k_editing_id ? o_updated : o_c)));
        setNotice(`Updated country "${o_updated.text_name}".`);
      } else if (s_tab === 'CITIES') {
        const o_updated = await updateCity(k_editing_id, k_edit_parent, text_trimmed);
        setCities((a_prev) => a_prev.map((o_c) => (o_c.k_city === k_editing_id ? o_updated : o_c)));
        setNotice(`Updated city "${o_updated.text_name}".`);
      } else {
        const o_updated = await updateCarModel(k_editing_id, k_edit_parent, text_trimmed);
        setCarModels((a_prev) => a_prev.map((o_m) => (o_m.k_car_model === k_editing_id ? o_updated : o_m)));
        setNotice(`Updated car model "${o_updated.text_name}".`);
      }
      setEditingId(null);
    } catch (e_err: unknown) {
      setError(e_err instanceof Error ? e_err.message : 'Failed to update record.');
    }
  };

  const handleDelete = async (k_id: number): Promise<void> => {
    setError(null);
    setNotice(null);
    try {
      if (s_tab === 'COUNTRIES') {
        await deleteCountry(k_id);
        setCountries((a_prev) => a_prev.filter((o_c) => o_c.k_country !== k_id));
        setNotice('Country removed.');
      } else if (s_tab === 'CITIES') {
        await deleteCity(k_id);
        setCities((a_prev) => a_prev.filter((o_c) => o_c.k_city !== k_id));
        setNotice('City removed.');
      } else {
        await deleteCarModel(k_id);
        setCarModels((a_prev) => a_prev.filter((o_m) => o_m.k_car_model !== k_id));
        setNotice('Car model removed.');
      }
    } catch (e_err: unknown) {
      setError(e_err instanceof Error ? e_err.message : 'Cannot delete referenced record.');
    }
  };

  return (
    <section className="heritage-card relative rounded-[6px] p-5 space-y-4">
      <span className="brass-rivet absolute top-2 left-2" aria-hidden="true" />
      <span className="brass-rivet absolute top-2 right-2" aria-hidden="true" />
      <span className="brass-rivet absolute bottom-2 left-2" aria-hidden="true" />
      <span className="brass-rivet absolute bottom-2 right-2" aria-hidden="true" />

      {/* Header & Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DED3B7] pb-3">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[#1A5634]" />
          <h2 className="text-[19px] font-extrabold text-[#1A2026] uppercase tracking-wider">
            REFERENCE CATALOGS (CRUD)
          </h2>
        </div>

        <div className="inline-flex items-center gap-1 bg-[#EFE6D2] p-1 rounded-[4px] border border-[#C9BC9D]">
          {(
            [
              { s_key: 'COUNTRIES', text_label: `COUNTRIES (${a_countries.length})` },
              { s_key: 'CITIES', text_label: `CITIES (${a_cities.length})` },
              { s_key: 'CAR_MODELS', text_label: `CAR MODELS (${a_car_models.length})` },
            ] as const
          ).map((o_item) => (
            <button
              key={o_item.s_key}
              type="button"
              onClick={() => handleTabSwitch(o_item.s_key)}
              className={`px-3 py-1 rounded-[3px] text-[12px] font-extrabold tracking-wider uppercase cursor-pointer transition-colors ${
                s_tab === o_item.s_key
                  ? 'bg-[#1A5634] text-[#FBF7EC] shadow-xs'
                  : 'text-[#4C4336] hover:bg-[#E4D9BF]'
              }`}
            >
              {o_item.text_label}
            </button>
          ))}
        </div>
      </div>

      {text_error && (
        <div className="px-3.5 py-2 rounded-[4px] bg-[#FCEAEA] border border-[#D48A8A] text-[13px] font-bold text-[#8E2424]">
          {text_error}
        </div>
      )}
      {text_notice && (
        <div className="px-3.5 py-2 rounded-[4px] bg-[#E8F3EC] border border-[#9AC7AB] text-[13px] font-bold text-[#1A5634]">
          {text_notice}
        </div>
      )}

      {/* Add Form */}
      <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-2 bg-[#F3ECDA] p-3 rounded-[4px] border border-[#D4C7A8]">
        {s_tab === 'CITIES' && (
          <select
            value={k_new_country}
            onChange={(o_e) => setNewCountry(Number(o_e.target.value))}
            aria-label="Country for new city"
            className="h-9 px-2.5 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-bold text-[#1C2126]"
          >
            {a_countries.map((o_c) => (
              <option key={o_c.k_country} value={o_c.k_country}>
                {o_c.text_name} ({o_c.s_code})
              </option>
            ))}
          </select>
        )}

        {s_tab === 'CAR_MODELS' && (
          <select
            value={k_new_manufacturer}
            onChange={(o_e) => setNewManufacturer(Number(o_e.target.value))}
            aria-label="Manufacturer for new car model"
            className="h-9 px-2.5 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-bold text-[#1C2126]"
          >
            {a_manufacturers.map((o_m) => (
              <option key={o_m.k_manufacturer} value={o_m.k_manufacturer}>
                {o_m.text_name}
              </option>
            ))}
          </select>
        )}

        <input
          type="text"
          value={text_new_name}
          onChange={(o_e) => setNewName(o_e.target.value)}
          placeholder={
            s_tab === 'COUNTRIES'
              ? 'NEW COUNTRY NAME...'
              : s_tab === 'CITIES'
                ? 'NEW CITY NAME...'
                : 'NEW CAR MODEL NAME...'
          }
          required
          className="flex-1 min-w-[180px] h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-semibold text-[#1C2126]"
        />

        {s_tab === 'COUNTRIES' && (
          <input
            type="text"
            value={s_new_code}
            onChange={(o_e) => setNewCode(o_e.target.value.toUpperCase())}
            placeholder="ISO (e.g. IT)"
            maxLength={8}
            required
            className="w-28 h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-bold uppercase text-[#1C2126]"
          />
        )}

        <button
          type="submit"
          className="btn-terracotta h-9 px-3.5 rounded-[4px] text-[#FBF7EC] text-[12.5px] font-extrabold tracking-wider uppercase inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ADD</span>
        </button>
      </form>

      {/* Records List */}
      {is_loading ? (
        <div className="py-10 flex items-center justify-center gap-2 text-[#5B5242] font-bold uppercase text-[13px]">
          <Loader2 className="w-5 h-5 animate-spin text-[#1A5634]" />
          <span>LOADING CATALOGS...</span>
        </div>
      ) : (
        <div className="divide-y divide-[#DED3B7] border border-[#D4C7A8] rounded-[4px] bg-[#FBF8F0] max-h-[340px] overflow-y-auto">
          {s_tab === 'COUNTRIES' &&
            a_countries.map((o_c) => {
              const is_editing = k_editing_id === o_c.k_country;
              return (
                <div key={o_c.k_country} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                  {is_editing ? (
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={text_edit_name}
                        onChange={(o_e) => setEditName(o_e.target.value)}
                        className="flex-1 h-8 px-2.5 bg-white border border-[#1A5634] rounded-[3px] text-[13px] font-bold"
                      />
                      <input
                        type="text"
                        value={s_edit_code}
                        onChange={(o_e) => setEditCode(o_e.target.value.toUpperCase())}
                        maxLength={8}
                        className="w-20 h-8 px-2 bg-white border border-[#1A5634] rounded-[3px] text-[13px] font-bold uppercase"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2 py-0.5 rounded-[3px] bg-[#EFE6D2] border border-[#C5B694] text-[11.5px] font-extrabold text-[#28241E]">
                        {o_c.s_code}
                      </span>
                      <span className="text-[14px] font-bold text-[#1A2026] truncate">{o_c.text_name}</span>
                      <span className="text-[11.5px] font-semibold text-[#6E6352]">
                        ({o_c.i_cities_count ?? 0} cities · {o_c.i_manufacturers_count ?? 0} mfrs)
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    {is_editing ? (
                      <>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="h-7 px-2.5 rounded-[3px] bg-[#1A5634] text-[#FBF7EC] text-[11.5px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>SAVE</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-7 px-2 rounded-[3px] bg-[#E7DEC8] text-[#2E271E] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(o_c.k_country);
                            setEditName(o_c.text_name);
                            setEditCode(o_c.s_code);
                          }}
                          className="btn-brass h-7 px-2.5 rounded-[3px] text-[11.5px] font-extrabold text-[#282115] uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>EDIT</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(o_c.k_country)}
                          className="btn-terracotta h-7 px-2.5 rounded-[3px] text-[11.5px] font-extrabold text-[#FBF7EC] uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>DEL</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

          {s_tab === 'CITIES' &&
            a_cities.map((o_city) => {
              const is_editing = k_editing_id === o_city.k_city;
              return (
                <div key={o_city.k_city} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                  {is_editing ? (
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      <select
                        value={k_edit_parent}
                        onChange={(o_e) => setEditParent(Number(o_e.target.value))}
                        className="h-8 px-2 bg-white border border-[#1A5634] rounded-[3px] text-[13px] font-bold"
                      >
                        {a_countries.map((o_c) => (
                          <option key={o_c.k_country} value={o_c.k_country}>
                            {o_c.text_name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={text_edit_name}
                        onChange={(o_e) => setEditName(o_e.target.value)}
                        className="flex-1 h-8 px-2.5 bg-white border border-[#1A5634] rounded-[3px] text-[13px] font-bold"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[14px] font-bold text-[#1A2026] truncate">{o_city.text_name}</span>
                      <span className="px-2 py-0.5 rounded-[3px] bg-[#EFE6D2] border border-[#C5B694] text-[11.5px] font-extrabold text-[#28241E]">
                        {o_city.o_country?.text_name ?? `#${o_city.k_country}`}
                      </span>
                      <span className="text-[11.5px] font-semibold text-[#6E6352]">
                        ({o_city.i_dealers_count ?? 0} dealers)
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    {is_editing ? (
                      <>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="h-7 px-2.5 rounded-[3px] bg-[#1A5634] text-[#FBF7EC] text-[11.5px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>SAVE</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-7 px-2 rounded-[3px] bg-[#E7DEC8] text-[#2E271E] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(o_city.k_city);
                            setEditName(o_city.text_name);
                            setEditParent(o_city.k_country);
                          }}
                          className="btn-brass h-7 px-2.5 rounded-[3px] text-[11.5px] font-extrabold text-[#282115] uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>EDIT</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(o_city.k_city)}
                          className="btn-terracotta h-7 px-2.5 rounded-[3px] text-[11.5px] font-extrabold text-[#FBF7EC] uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>DEL</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

          {s_tab === 'CAR_MODELS' &&
            a_car_models.map((o_model) => {
              const is_editing = k_editing_id === o_model.k_car_model;
              return (
                <div key={o_model.k_car_model} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                  {is_editing ? (
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      <select
                        value={k_edit_parent}
                        onChange={(o_e) => setEditParent(Number(o_e.target.value))}
                        className="h-8 px-2 bg-white border border-[#1A5634] rounded-[3px] text-[13px] font-bold"
                      >
                        {a_manufacturers.map((o_m) => (
                          <option key={o_m.k_manufacturer} value={o_m.k_manufacturer}>
                            {o_m.text_name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={text_edit_name}
                        onChange={(o_e) => setEditName(o_e.target.value)}
                        className="flex-1 h-8 px-2.5 bg-white border border-[#1A5634] rounded-[3px] text-[13px] font-bold"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2 py-0.5 rounded-[3px] bg-[#EFE6D2] border border-[#C5B694] text-[11.5px] font-extrabold text-[#28241E]">
                        {o_model.o_manufacturer?.text_name ?? `#${o_model.k_manufacturer}`}
                      </span>
                      <span className="text-[14px] font-bold text-[#1A2026] truncate">{o_model.text_name}</span>
                      <span className="text-[11.5px] font-semibold text-[#6E6352]">
                        ({o_model.i_cars_count ?? 0} cars)
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    {is_editing ? (
                      <>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="h-7 px-2.5 rounded-[3px] bg-[#1A5634] text-[#FBF7EC] text-[11.5px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>SAVE</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-7 px-2 rounded-[3px] bg-[#E7DEC8] text-[#2E271E] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(o_model.k_car_model);
                            setEditName(o_model.text_name);
                            setEditParent(o_model.k_manufacturer);
                          }}
                          className="btn-brass h-7 px-2.5 rounded-[3px] text-[11.5px] font-extrabold text-[#282115] uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>EDIT</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(o_model.k_car_model)}
                          className="btn-terracotta h-7 px-2.5 rounded-[3px] text-[11.5px] font-extrabold text-[#FBF7EC] uppercase inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>DEL</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </section>
  );
}

