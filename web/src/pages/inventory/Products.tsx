// web/src/pages/inventory/Products.tsx
import { useEffect, useState } from 'react';
import type { Product } from '../../api/index';
import { getProducts, upsertProduct, deleteProduct } from '../../api/index';

const emptyRow: Product = {
  product_code: '',
  name: '',
  pack_unit: 12,
  vat_rate: 0.15,
  brand_code: null,
};

export default function Products() {
  const [rows, setRows] = useState<Product[]>([]);
  const [edit, setEdit] = useState<Product>(emptyRow);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      setRows(await getProducts());
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function onChange<K extends keyof Product>(key: K, v: Product[K]) {
    setEdit(prev => ({ ...prev, [key]: v }));
  }

  async function save() {
    if (!edit.product_code || !edit.name) {
      setError('Product code and name are required.');
      return;
    }
    try {
      setSaving(true);
      await upsertProduct(edit);
      setEdit(emptyRow);
      await load();
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setSaving(false);
    }
  }

  async function remove(code: string) {
    if (!code) return;
    try {
      setSaving(true);
      await deleteProduct(code);
      await load();
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-3">Products</h2>

      {error && (
        <div className="mb-3 text-red-600">{error}</div>
      )}

      <div className="border rounded p-3 mb-4 bg-white">
        <div className="grid grid-cols-5 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Product Code</label>
            <input
              className="w-full border rounded px-2 py-1"
              value={edit.product_code}
              onChange={e => onChange('product_code', e.target.value.toUpperCase())}
              placeholder="WW-1.5L-CTN"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-slate-500 mb-1">Name</label>
            <input
              className="w-full border rounded px-2 py-1"
              value={edit.name}
              onChange={e => onChange('name', e.target.value)}
              placeholder="Water 1.5L Carton"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Pack Unit</label>
            <input
              className="w-full border rounded px-2 py-1"
              type="number"
              min={1}
              value={edit.pack_unit}
              onChange={e => onChange('pack_unit', Number(e.target.value || 0))}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">VAT Rate</label>
            <input
              className="w-full border rounded px-2 py-1"
              type="number"
              step="0.0001"
              value={edit.vat_rate ?? 0}
              onChange={e => onChange('vat_rate', Number(e.target.value || 0))}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Brand Code</label>
            <input
              className="w-full border rounded px-2 py-1"
              value={edit.brand_code ?? ''}
              onChange={e => onChange('brand_code', e.target.value || null)}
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
              <th className="text-left px-3 py-2 border-b">Code</th>
              <th className="text-left px-3 py-2 border-b">Name</th>
              <th className="text-right px-3 py-2 border-b">Pack</th>
              <th className="text-right px-3 py-2 border-b">VAT</th>
              <th className="text-left px-3 py-2 border-b">Brand</th>
              <th className="px-3 py-2 border-b"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-3 py-3" colSpan={6}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="px-3 py-3" colSpan={6}>No products</td></tr>
            ) : rows.map(p => (
              <tr key={p.product_code} className="hover:bg-slate-50">
                <td className="px-3 py-2 border-b">{p.product_code}</td>
                <td className="px-3 py-2 border-b">{p.name}</td>
                <td className="px-3 py-2 border-b text-right">{p.pack_unit}</td>
                <td className="px-3 py-2 border-b text-right">{(p.vat_rate ?? 0).toFixed(4)}</td>
                <td className="px-3 py-2 border-b">{p.brand_code ?? ''}</td>
                <td className="px-3 py-2 border-b text-right">
                  <button className="text-blue-700 mr-3" onClick={() => setEdit({ ...p })}>Edit</button>
                  <button className="text-red-700" onClick={() => remove(p.product_code)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
