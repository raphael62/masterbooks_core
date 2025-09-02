// web/src/pages/sales/Customers.tsx
import { useEffect, useState } from 'react';
import type { Customer } from '../../api/index';
import { getCustomers, upsertCustomer, deleteCustomer } from '../../api/index';


const empty: Customer = {
  cust_code: '',
  name: '',
  phone: '',
  address: '',
};

export default function Customers() {
  const [rows, setRows] = useState<Customer[]>([]);
  const [edit, setEdit] = useState<Customer>(empty);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setLoading(true);
      setRows(await getCustomers());
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function onChange<K extends keyof Customer>(k: K, v: Customer[K]) {
    setEdit(prev => ({ ...prev, [k]: v }));
  }

  async function save() {
    if (!edit.cust_code || !edit.name) {
      setError('Customer code and name are required.');
      return;
    }
    try {
      setSaving(true);
      await upsertCustomer(edit);
      setEdit(empty);
      await load();
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setSaving(false);
    }
  }

  async function remove(code: string) {
    try {
      setSaving(true);
      await deleteCustomer(code);
      await load();
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-3">Customers</h2>

      {error && <div className="mb-3 text-red-600">{error}</div>}

      <div className="border rounded p-3 mb-4 bg-white">
        <div className="grid grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Code</label>
            <input
              className="w-full border rounded px-2 py-1"
              value={edit.cust_code}
              onChange={e => onChange('cust_code', e.target.value.toUpperCase())}
              placeholder="CUST-001"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Name</label>
            <input
              className="w-full border rounded px-2 py-1"
              value={edit.name}
              onChange={e => onChange('name', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Phone</label>
            <input
              className="w-full border rounded px-2 py-1"
              value={edit.phone ?? ''}
              onChange={e => onChange('phone', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Address</label>
            <input
              className="w-full border rounded px-2 py-1"
              value={edit.address ?? ''}
              onChange={e => onChange('address', e.target.value)}
            />
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button className="px-3 py-1 rounded border" onClick={() => setEdit(empty)}>Clear</button>
        </div>
      </div>

      <div className="overflow-auto border rounded bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="text-left px-3 py-2 border-b">Code</th>
              <th className="text-left px-3 py-2 border-b">Name</th>
              <th className="text-left px-3 py-2 border-b">Phone</th>
              <th className="text-left px-3 py-2 border-b">Address</th>
              <th className="px-3 py-2 border-b"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-3 py-3" colSpan={5}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="px-3 py-3" colSpan={5}>No customers</td></tr>
            ) : rows.map(c => (
              <tr key={c.cust_code} className="hover:bg-slate-50">
                <td className="px-3 py-2 border-b">{c.cust_code}</td>
                <td className="px-3 py-2 border-b">{c.name}</td>
                <td className="px-3 py-2 border-b">{c.phone ?? ''}</td>
                <td className="px-3 py-2 border-b">{c.address ?? ''}</td>
                <td className="px-3 py-2 border-b text-right">
                  <button className="text-blue-700 mr-3" onClick={() => setEdit({ ...c })}>Edit</button>
                  <button className="text-red-700" onClick={() => remove(c.cust_code)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
