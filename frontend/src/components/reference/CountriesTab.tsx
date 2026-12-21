import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  createCountry,
  deleteCountry,
  type ReferenceCountry,
  updateCountry,
} from '../../api/countriesApi';

/**
 * Props for the CountriesTab component.
 */
interface CountriesTabProps {
  a_countries: ReferenceCountry[];
  onCountriesChange: React.Dispatch<React.SetStateAction<ReferenceCountry[]>>;
  onError: (text_message: string | null) => void;
  onNotice: (text_message: string | null) => void;
}

/**
 * CRUD tab for managing country reference records.
 *
 * @param o_props Country list and feedback callbacks.
 * @returns Rendered countries add form and editable list.
 */
export function CountriesTab({
  a_countries,
  onCountriesChange,
  onError,
  onNotice,
}: CountriesTabProps) {
  const [text_new_name, setNewName] = useState<string>('');
  const [s_new_code, setNewCode] = useState<string>('');
  const [k_editing_id, setEditingId] = useState<number | null>(null);
  const [text_edit_name, setEditName] = useState<string>('');
  const [s_edit_code, setEditCode] = useState<string>('');

  const handleCreate = async (o_event: React.FormEvent): Promise<void> => {
    o_event.preventDefault();
    onError(null);
    onNotice(null);
    const text_trimmed = text_new_name.trim();
    if (!text_trimmed) return;

    try {
      const o_created = await createCountry(text_trimmed, s_new_code.trim().toUpperCase());
      onCountriesChange((a_prev) =>
        [...a_prev, o_created].sort((o_a, o_b) => o_a.text_name.localeCompare(o_b.text_name)),
      );
      onNotice(`Added country "${o_created.text_name}".`);
      setNewName('');
      setNewCode('');
    } catch (e_err: unknown) {
      onError(e_err instanceof Error ? e_err.message : 'Failed to create country.');
    }
  };

  const handleSaveEdit = async (): Promise<void> => {
    if (k_editing_id === null) return;
    onError(null);
    onNotice(null);
    const text_trimmed = text_edit_name.trim();
    if (!text_trimmed) return;

    try {
      const o_updated = await updateCountry(
        k_editing_id,
        text_trimmed,
        s_edit_code.trim().toUpperCase(),
      );
      onCountriesChange((a_prev) =>
        a_prev.map((o_c) => (o_c.k_country === k_editing_id ? o_updated : o_c)),
      );
      onNotice(`Updated country "${o_updated.text_name}".`);
      setEditingId(null);
    } catch (e_err: unknown) {
      onError(e_err instanceof Error ? e_err.message : 'Failed to update country.');
    }
  };

  const handleDelete = async (k_country: number): Promise<void> => {
    onError(null);
    onNotice(null);
    try {
      await deleteCountry(k_country);
      onCountriesChange((a_prev) => a_prev.filter((o_c) => o_c.k_country !== k_country));
      onNotice('Country removed.');
    } catch (e_err: unknown) {
      onError(e_err instanceof Error ? e_err.message : 'Cannot delete referenced country.');
    }
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleCreate}
        className="flex flex-wrap items-center gap-2 bg-[#F3ECDA] p-3 rounded-[4px] border border-[#D4C7A8]"
      >
        <input
          type="text"
          value={text_new_name}
          onChange={(o_e) => setNewName(o_e.target.value)}
          placeholder="NEW COUNTRY NAME..."
          required
          className="flex-1 min-w-[180px] h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-semibold text-[#1C2126]"
        />
        <input
          type="text"
          value={s_new_code}
          onChange={(o_e) => setNewCode(o_e.target.value.toUpperCase())}
          placeholder="ISO (e.g. IT)"
          maxLength={8}
          required
          className="w-28 h-9 px-3 bg-[#FBF8F0] border border-[#C7B998] rounded-[4px] text-[13px] font-bold uppercase text-[#1C2126]"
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
        {a_countries.map((o_c) => {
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
      </div>
    </div>
  );
}

