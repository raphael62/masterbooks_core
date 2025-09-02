// web/src/pages/forms/PriceForm.tsx
import { useEffect, useState } from 'react';
import { Button } from '../../components/FormBits';
import { createPrice, getProducts } from '../../api/index';

type PriceType = 'cost' | 'wholesale' | 'retail' | 'bottle';
type PriceFormState = {
  product_code: string;
  price_type: PriceType;
  unit_price_ctn: number;
  tax_rate: number;
  start_date: string;
  end_date: string | null;
};

type ProductLite = { product_code: string; name: string };
const PTYPES: PriceType[] = ['cost', 'wholesale', 'retail', 'bottle'];

export default function PriceForm({ onClose, onSaved }: { onClose: () => void; onSaved?: () => void }) {
  const [products, setProducts] = useState<ProductLite[]>([]);
  const [form, setForm] = useState<PriceFormState>({
    product_code: '',
    price_type: 'wholesale',
    unit_price_ctn: 0,
    tax_rate: 0.15,
    start_date: new Date().toISOString().slice(0, 10),
    end_date: null,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { (async () => { try { setProducts(await getProducts()); } catch {} })(); }, []);
  function set<K extends keyof PriceFormState>(k: K, v: PriceFormState[K]) { setForm((f) => ({ ...f, [k]: v })); }

  async function save() {
    setErr(null);
    if (!form.product_code.trim()) { setErr('Product is required.'); return; }
    if (!form.unit_price_ctn || form.unit_price_ctn <= 0) { setErr('Unit price per carton must be > 0.'); return; }
    if (!form.start_date) { setErr('Start date is required.'); return; }

    setSaving(true);
    try {
      await createPrice({
        product_code: form.product_code,
        price_type: form.price_type,
        unit_price_ctn: Number(form.unit_price_ctn),
        tax_rate: Number(form.tax_rate),
        start_date: form.start_date,
        end_date: form.end_date || null,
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
      <div className="w-[760px] max-w-full overflow-hidden rounded-lg bg-white shadow-xl">
        <div className="border-b bg-slate-50 px-4 py-2 text-sm font-semibold">New Price (Carton-based)</div>
        <div className="max-h-[75vh] space-y-4 overflow-auto p-4 text-sm">
          {err && <div className="rounded bg-red-50 p-2 text-red-700">{err}</div>}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-6">
              <label className="mb-1 block text-slate-600">Product *</label>
              <input list="product-codes" value={form.product_code} onChange={(e) => set('product_code', e.target.value)} placeholder="Type code or pick..." className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
              <datalist id="product-codes">
                {products.map(p => <option key={p.product_code} value={p.product_code}>{p.name}</option>)}
              </datalist>
            </div>
            <div className="col-span-3">
              <label className="mb-1 block text-slate-600">Price Type *</label>
              <select value={form.price_type} onChange={(e) => set('price_type', e.target.value as PriceType)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300">
                {PTYPES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="col-span-3">
              <label className="mb-1 block text-slate-600">Unit Price / Ctn *</label>
              <input type="number" step="0.01" value={form.unit_price_ctn} onChange={(e) => set('unit_price_ctn', Number(e.target.value))} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-3">
              <label className="mb-1 block text-slate-600">Tax Rate (decimal)</label>
              <input type="number" step="0.01" value={form.tax_rate} onChange={(e) => set('tax_rate', Number(e.target.value))} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
              <div className="text-xs text-slate-500">e.g. 0.15 for 15%</div>
            </div>
            <div className="col-span-3">
              <label className="mb-1 block text-slate-600">Start Date *</label>
              <input type="date" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-3">
              <label className="mb-1 block text-slate-600">End Date (optional)</label>
              <input type="date" value={form.end_date || ''} onChange={(e) => set('end_date', e.target.value || null)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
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
