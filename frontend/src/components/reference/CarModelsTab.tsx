import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  createCarModel,
  deleteCarModel,
  type ReferenceCarModel,
  updateCarModel,
} from '../../api/carModelsApi';
import type { ReferenceManufacturer } from '../../api/manufacturersApi';

/**
 * Props for the CarModelsTab component.
 */
interface CarModelsTabProps {
  a_car_models: ReferenceCarModel[];
  a_manufacturers: ReferenceManufacturer[];
  onCarModelsChange: React.Dispatch<React.SetStateAction<ReferenceCarModel[]>>;
  onError: (text_message: string | null) => void;
  onNotice: (text_message: string | null) => void;
}

/**
 * CRUD tab for managing car model reference records.
 *
 * @param o_props Car model/manufacturer lists and feedback callbacks.
 * @returns Rendered car models add form and editable list.
 */
export function CarModelsTab({
  a_car_models,
  a_manufacturers,
  onCarModelsChange,
  onError,
  onNotice,
}: CarModelsTabProps) {
  const [text_new_name, setNewName] = useState<string>('');
  const [k_new_manufacturer, setNewManufacturer] = useState<number>(
    a_manufacturers[0]?.k_manufacturer ?? 0,
  );
  const [k_editing_id, setEditingId] = useState<number | null>(null);
  const [text_edit_name, setEditName] = useState<string>('');
  const [k_edit_manufacturer, setEditManufacturer] = useState<number>(0);

  const k_selected_mfr = k_new_manufacturer || a_manufacturers[0]?.k_manufacturer || 0;

  const handleCreate = async (o_event: React.FormEvent): Promise<void> => {
    o_event.preventDefault();
    onError(null);
    onNotice(null);
    const text_trimmed = text_new_name.trim();
    if (!text_trimmed || !k_selected_mfr) return;

    try {
      const o_created = await createCarModel(k_selected_mfr, text_trimmed);
      onCarModelsChange((a_prev) =>
        [...a_prev, o_created].sort((o_a, o_b) => o_a.text_name.localeCompare(o_b.text_name)),
      );
      onNotice(`Added car model "${o_created.text_name}".`);
      setNewName('');
    } catch (e_err: unknown) {
      onError(e_err instanceof Error ? e_err.message : 'Failed to create car model.');
    }
  };

  const handleSaveEdit = async (): Promise<void> => {
    if (k_editing_id === null) return;
    onError(null);
    onNotice(null);
    const text_trimmed = text_edit_name.trim();
    if (!text_trimmed) return;

    try {
      const o_updated = await updateCarModel(k_editing_id, k_edit_manufacturer, text_trimmed);
      onCarModelsChange((a_prev) =>
        a_prev.map((o_m) => (o_m.k_car_model === k_editing_id ? o_updated : o_m)),
      );
      onNotice(`Updated car model "${o_updated.text_name}".`);
      setEditingId(null);
    } catch (e_err: unknown) {
      onError(e_err instanceof Error ? e_err.message : 'Failed to update car model.');
    }
  };

  const handleDelete = async (k_car_model: number): Promise<void> => {
    onError(null);
    onNotice(null);
    try {
      await deleteCarModel(k_car_model);
      onCarModelsChange((a_prev) => a_prev.filter((o_m) => o_m.k_car_model !== k_car_model));
      onNotice('Car model removed.');
    } catch (e_err: unknown) {
      onError(e_err instanceof Error ? e_err.message : 'Cannot delete referenced car model.');
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleCreate}
        className="flex flex-wrap items-center gap-2 bg-[#F3ECDA] p-3 rounded-[4px] border border-[#D4C7A8]"
      >
        <select
          value={k_selected_mfr}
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
        <input
          type="text"
          value={text_new_name}
          onChange={(o_e) => setNewName(o_e.target.value)}
          placeholder="NEW CAR MODEL NAME..."
          required
          className="flex-1 min-w-[180px] h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-semibold text-[#1C2126]"
        />
        <button
          type="submit"
          className="btn-terracotta h-9 px-3.5 rounded-[4px] text-[#FBF7EC] text-[12.5px] font-extrabold tracking-wider uppercase inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ADD</span>
        </button>
      </form>

      <div className="divide-y divide-[#DED3B7] border border-[#D4C7A8] rounded-[4px] bg-[#FBF8F0] max-h-[340px] overflow-y-auto">
        {a_car_models.map((o_model) => {
          const is_editing = k_editing_id === o_model.k_car_model;
          return (
            <div key={o_model.k_car_model} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
              {is_editing ? (
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <select
                    value={k_edit_manufacturer}
                    onChange={(o_e) => setEditManufacturer(Number(o_e.target.value))}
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
                        setEditManufacturer(o_model.k_manufacturer);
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
    </div>
  );
}

