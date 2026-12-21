import { useEffect, useState } from 'react';
import { Database, Loader2 } from 'lucide-react';
import type { ReferenceCarModel } from '../api/carModelsApi';
import type { ReferenceCity } from '../api/citiesApi';
import type { ReferenceCountry } from '../api/countriesApi';
import type { ReferenceManufacturer } from '../api/manufacturersApi';
import { fetchAllReferences } from '../api/referenceApi';
import { CarModelsTab } from './reference/CarModelsTab';
import { CitiesTab } from './reference/CitiesTab';
import { CountriesTab } from './reference/CountriesTab';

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

  useEffect(() => {
    let is_active = true;
    fetchAllReferences()
      .then((o_data) => {
        if (!is_active) return;
        setCountries(o_data.a_countries);
        setCities(o_data.a_cities);
        setManufacturers(o_data.a_manufacturers);
        setCarModels(o_data.a_car_models);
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
    setError(null);
    setNotice(null);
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

      {is_loading ? (
        <div className="py-10 flex items-center justify-center gap-2 text-[#5B5242] font-bold uppercase text-[13px]">
          <Loader2 className="w-5 h-5 animate-spin text-[#1A5634]" />
          <span>LOADING CATALOGS...</span>
        </div>
      ) : s_tab === 'COUNTRIES' ? (
        <CountriesTab
          a_countries={a_countries}
          onCountriesChange={setCountries}
          onError={setError}
          onNotice={setNotice}
        />
      ) : s_tab === 'CITIES' ? (
        <CitiesTab
          a_cities={a_cities}
          a_countries={a_countries}
          onCitiesChange={setCities}
          onError={setError}
          onNotice={setNotice}
        />
      ) : (
        <CarModelsTab
          a_car_models={a_car_models}
          a_manufacturers={a_manufacturers}
          onCarModelsChange={setCarModels}
          onError={setError}
          onNotice={setNotice}
        />
      )}
    </section>
  );
}
