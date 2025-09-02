// web/src/pages/forms/CustomerForm.tsx
import { useState } from 'react';
import { Button } from '../../components/FormBits';
import { createCustomer } from '../../api/index';

type CustomerFormState = {
  cust_code: string;
  cust_name: string;
  phone?: string;
  address?: string;
  is_active?: boolean;
};

export default function CustomerForm({ onClose, onSaved }: { onClose: () => void; onSaved?: () => void }) {
  const [form, setForm] = useState<CustomerFormState>({
    cust_code: '',
    cust_name: '',
    phone: '',
    address: '',
    is_active: true,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function set<K extends keyof CustomerFormState>(k: K, v: CustomerFormState[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setErr(null);
    if (!form.cust_code.trim() || !form.cust_name.trim()) {
      setErr('Customer code and name are required.');
      return;
    }
    setSaving(true);
    try {
      await createCustomer(form as any);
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
        <div className="border-b bg-slate-50 px-4 py-2 text-sm font-semibold">New Customer</div>
        <div className="max-h-[75vh] space-y-4 overflow-auto p-4 text-sm">
          {err && <div className="rounded bg-red-50 p-2 text-red-700">{err}</div>}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-6">
              <label className="mb-1 block text-slate-600">Customer Code *</label>
              <input value={form.cust_code} onChange={(e) => set('cust_code', e.target.value)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-6">
              <label className="mb-1 block text-slate-600">Name *</label>
              <input value={form.cust_name} onChange={(e) => set('cust_name', e.target.value)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-6">
              <label className="mb-1 block text-slate-600">Phone</label>
              <input value={form.phone || ''} onChange={(e) => set('phone', e.target.value)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
            </div>
            <div className="col-span-6">
              <label className="mb-1 block text-slate-600">Address</label>
              <input value={form.address || ''} onChange={(e) => set('address', e.target.value)} className="h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300" />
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
