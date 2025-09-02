// web/src/pages/forms/ProductForm.tsx
import { useState } from 'react';
import { Button } from '../../components/FormBits';
import { createProduct } from '../../api/index';

type ProductFormState = {
  product_code: string;
  name: string;
  pack_unit: number;
  empties_price?: number;
  is_active?: boolean;
};

export default function ProductForm({ onClose, onSaved }: { onClose: () => void; onSaved?: () => void }) {
  const [form, setForm] = useState<ProductFormState>({
    product_code: '',
    name: '',
    pack_unit: 12,
    empties_price: 0,
    is_active: true,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function set<K extends keyof ProductFormState>(k: K, v: ProductFormState[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setErr(null);
    if (!form.product_code.trim() || !form.name.trim() || !form.pack_unit) {
      setErr('Product code, name and pack unit are required.');
      return;
    }
    setSaving(true);
    try {
      await createProduct({
        ...form,
        pack_unit: Number(form.pack_unit),
        empties_price: Number(form.empties_price || 0),
      } as any);
      onSaved?.();
      onClose();
    } catch (e: any) {
      setErr(e?.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-[700px] max-w-full overflow-hidden rounded-lg bg-white shadow-xl">
        <div className="border-b bg-slate-50 px-4 py-2 text-sm font-semibold">New Product</div>
        <div className="max-h-[75vh] space-y-4 overflow-auto p-4 text-sm">
          {err && <div className="rounded bg-red-50 p-2 text-red-700">{err}</div>}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-6">
              <label className="mb-1 block text-slate-600">Product Code *</label>
              <input value={form.product_code} onChange={(e) => set('product_code', e.target.value)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-6">
              <label className="mb-1 block text-slate-600">Name *</label>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-4">
              <label className="mb-1 block text-slate-600">Pack Unit *</label>
              <input type="number" min={1} value={form.pack_unit} onChange={(e) => set('pack_unit', Number(e.target.value))} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-4">
              <label className="mb-1 block text-slate-600">Empties Price</label>
              <input type="number" step="0.01" value={form.empties_price ?? 0} onChange={(e) => set('empties_price', Number(e.target.value))} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-4">
              <label className="mb-1 block text-slate-600">Active</label>
              <select value={form.is_active ? '1' : '0'} onChange={(e) => set('is_active', e.target.value === '1')} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300">
                <option value="1">Yes</option>
                <option value="0">No</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 p-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
        </div>
      </div>
    </div>
  );
}
