// web/src/pages/sales/PriceList.tsx
import { useEffect, useState } from 'react';
import type { PriceRow, PriceType } from '../../api/index';
import { getPrices, upsertPrice, deletePrice } from '../../api/index';


const emptyRow: PriceRow = {
  product_code: '',
  price_type: 'wholesale',
  price_per_ctn: 0,
};

const TYPES: PriceType[] = ['cost', 'wholesale', 'retail', 'bottle'];

export default function PriceList() {
  const [rows, setRows] = useState<PriceRow[]>([]);
  const [edit, setEdit] = useState<PriceRow>(emptyRow);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      setRows(await getPrices());
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  function onChange<K extends keyof PriceRow>(k: K, v: PriceRow[K]) {
    setEdit(prev => ({ ...prev, [k]: v }));
  }

  async function save() {
    if (!edit.product_code) {
      setError('Product code is required.');
      return;
    }
    try {
      setSaving(true);
      await upsertPrice(edit);
      setEdit(emptyRow);
      await load();
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setSaving(false);
    }
  }

  async function remove(product_code: string, price_type: PriceType) {
    try {
      setSaving(true);
      await deletePrice(product_code, price_type);
      await load();
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-3">Price List</h2>

      {error && <div className="mb-3 text-red-600">{error}</div>}

      <div className="border rounded p-3 mb-4 bg-white">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Product Code</label>
            <input
              className="w-full border rounded px-2 py-1"
              value={edit.product_code}
              onChange={e => onChange('product_code', e.target.value.toUpperCase())}
              placeholder="WW-1.5L-CTN"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Price Type</label>
            <select
              className="w-full border rounded px-2 py-1"
              value={edit.price_type}
              onChange={e => onChange('price_type', e.target.value as PriceType)}
            >
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Price / Ctn</label>
            <input
              className="w-full border rounded px-2 py-1 text-right"
              type="number"
              step="0.01"
              value={edit.price_per_ctn}
              onChange={e => onChange('price_per_ctn', Number(e.target.value || 0))}
            />
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button className="px-3 py-1 rounded border" onClick={() => setEdit(emptyRow)}>Clear</button>
        </div>
      </div>

      <div className="overflow-auto border rounded bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left px-3 py-2 border-b">Product</th>
              <th className="text-left px-3 py-2 border-b">Type</th>
              <th className="text-right px-3 py-2 border-b">Price/Ctn</th>
              <th className="px-3 py-2 border-b"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-3 py-3" colSpan={4}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="px-3 py-3" colSpan={4}>No prices</td></tr>
            ) : rows.map(r => (
              <tr key={`${r.product_code}-${r.price_type}`} className="hover:bg-slate-50">
                <td className="px-3 py-2 border-b">{r.product_code}</td>
                <td className="px-3 py-2 border-b">{r.price_type}</td>
                <td className="px-3 py-2 border-b text-right">{r.price_per_ctn.toFixed(2)}</td>
                <td className="px-3 py-2 border-b text-right">
                  <button className="text-blue-700 mr-3" onClick={() => setEdit({ ...r })}>Edit</button>
                  <button className="text-red-700" onClick={() => remove(r.product_code, r.price_type)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
