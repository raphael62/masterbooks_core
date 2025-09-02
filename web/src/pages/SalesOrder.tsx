import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getProducts, getCustomers, computeLine, createOrder } from '../api'
import type { Product, Customer } from '../api'

import Lookup from '../components/Lookup'

type PriceType = 'cost'|'wholesale'|'retail'|'bottle'
type LineDraft = { productCode: string; btlQty?: number; ctnQty?: number }
type Line = LineDraft & { name: string; packUnit: number; unitPriceCtn: number; ctnQtyEff: number; lineTotal: number }

const today = new Date().toISOString().slice(0,10)
const VAT = 0.1525

export default function SalesOrder() {
  const { data: products = [] }  = useQuery({ queryKey: ['products'],  queryFn: getProducts })
  const { data: customers = [] } = useQuery({ queryKey: ['customers'], queryFn: getCustomers })

  // header
  const [custCode, setCustCode] = useState('')
  const [priceType, setPriceType] = useState<PriceType>('retail')
  const [invoiceDate, setInvoiceDate] = useState(today)
  const selectedCustomer = useMemo(() => customers.find(c => c.cust_code === custCode), [customers, custCode])

  // line entry
  const [productCode, setProductCode] = useState('')
  const [btlQty, setBtlQty] = useState<number | ''>('')
  const [ctnQty, setCtnQty] = useState<number | ''>('')

  const [preview, setPreview] = useState<{ctnQty:number; unitPriceCtn:number; packUnit:number; lineTotal:number} | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [rowSel, setRowSel] = useState<number | null>(null)

  const [saving, setSaving] = useState(false)
  const gross = useMemo(() => lines.reduce((s, x) => s + x.lineTotal, 0), [lines])

  // default price type from customer
  useEffect(() => { if (selectedCustomer) setPriceType(selectedCustomer.price_type) }, [selectedCustomer?.cust_code])

  const product = useMemo(() => products.find(p => p.product_code === productCode), [products, productCode])

  // lookups
  const [showCustLookup, setShowCustLookup] = useState(false)
  const [showProdLookup, setShowProdLookup] = useState(false)

  async function onCompute() {
    if (!productCode) { setShowProdLookup(true); return }
    const r = await computeLine({
      productCode, priceType, invoiceDate,
      btlQty: btlQty === '' ? undefined : Number(btlQty),
      ctnQty: ctnQty === '' ? undefined : Number(ctnQty)
    })
    setPreview({ ctnQty: r.ctnQty, unitPriceCtn: Number(r.unitPriceCtn), packUnit: r.packUnit, lineTotal: r.lineTotal })
  }

  function addLine() {
    if (!preview || !product) return
    const line: Line = {
      productCode,
      name: product.name,
      packUnit: product.pack_unit,
      btlQty: btlQty === '' ? undefined : Number(btlQty),
      ctnQty: ctnQty === '' ? undefined : Number(ctnQty),
      unitPriceCtn: preview.unitPriceCtn,
      ctnQtyEff: preview.ctnQty,
      lineTotal: preview.lineTotal
    }
    setLines(l => [...l, line])
    setProductCode(''); setBtlQty(''); setCtnQty(''); setPreview(null)
  }

  function removeSelected() {
    if (rowSel === null) return
    setLines(xs => xs.filter((_, i) => i !== rowSel))
    setRowSel(null)
  }

  async function save() {
    if (!custCode) return alert('Pick a customer')
    if (!lines.length) return alert('Add at least one line')

    setSaving(true)
    try {
      const resp = await createOrder({
        invoiceDate, custCode, priceType,
        items: lines.map(x => ({ productCode: x.productCode, btlQty: x.btlQty, ctnQty: x.ctnQty }))
      })
      alert(`Saved: ${resp.invoiceNo}  (Gross: ${resp.gross.toFixed(2)})`)
      setLines([]); setRowSel(null)
    } catch (e:any) {
      alert('Save failed: ' + (e?.message || e))
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <button onClick={() => { setLines([]); setRowSel(null); setCustCode(''); setProductCode(''); setBtlQty(''); setCtnQty(''); }}
                className="h-9 rounded-md border border-slate-300 px-3 text-sm">New</button>
        <button onClick={save} disabled={!custCode || lines.length===0 || saving}
                className="h-9 rounded-md bg-brand-600 px-4 text-sm text-white disabled:opacity-50">
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button onClick={removeSelected} disabled={rowSel===null}
                className="h-9 rounded-md border border-slate-300 px-3 text-sm">Remove line</button>
        <div className="ml-auto text-xs text-slate-600">Tip: Esc closes lookups</div>
      </div>

      {/* Header */}
      <div className="rounded-lg border bg-white p-4">
        <h2 className="mb-3 text-[16px] font-semibold">Sales Order</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-slate-600">Customer</label>
            <div className="flex gap-2">
              <select value={custCode} onChange={e => setCustCode(e.target.value)}
                className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm">
                <option value="">-- choose --</option>
                {customers.map((c:Customer) => <option key={c.cust_code} value={c.cust_code}>{c.cust_name}</option>)}
              </select>
              <button onClick={() => setShowCustLookup(true)} className="h-9 rounded-md border px-3 text-sm">…</button>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-600">Price Type</label>
            <select value={priceType} onChange={e => setPriceType(e.target.value as PriceType)}
              className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm">
              <option value="retail">retail</option>
              <option value="wholesale">wholesale</option>
              <option value="bottle">bottle</option>
              <option value="cost">cost</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-600">Invoice Date</label>
            <input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)}
              className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm" />
          </div>
        </div>
      </div>

      {/* Line entry */}
      <div className="rounded-lg border bg-white p-4">
        <h3 className="mb-3 text-[15px] font-medium">Line Entry</h3>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-[2fr_1fr_1fr_auto_auto]">
          <div>
            <label className="mb-1 block text-xs text-slate-600">Product</label>
            <div className="flex gap-2">
              <select value={productCode} onChange={e => setProductCode(e.target.value)}
                className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm">
                <option value="">-- choose --</option>
                {products.map((p:Product) => (
                  <option key={p.product_code} value={p.product_code}>
                    {p.product_code} — {p.name} (pack {p.pack_unit})
                  </option>
                ))}
              </select>
              <button onClick={() => setShowProdLookup(true)} className="h-9 rounded-md border px-3 text-sm">…</button>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-600">Btl Qty</label>
            <input type="number" min={0} value={btlQty}
              onChange={e => setBtlQty(e.target.value===''? '' : Number(e.target.value))}
              className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-600">Ctn Qty</label>
            <input type="number" step="0.0001" min={0} value={ctnQty}
              onChange={e => setCtnQty(e.target.value===''? '' : Number(e.target.value))}
              className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm" />
          </div>
          <button onClick={onCompute} className="h-9 rounded-md border border-slate-300 px-3 text-sm">Compute</button>
          <button onClick={addLine} disabled={!preview}
            className="h-9 rounded-md bg-brand-600 px-3 text-sm text-white disabled:opacity-50">Add line</button>
        </div>

        {preview && (
          <div className="mt-2 text-[13px]">
            <span className="mr-2 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs">
              pack {preview.packUnit}
            </span>
            cartons: <strong>{preview.ctnQty}</strong>{' · '}
            price/ctn: <strong>{preview.unitPriceCtn.toFixed(2)}</strong>{' · '}
            line total: <strong>{preview.lineTotal.toFixed(2)}</strong>
          </div>
        )}
      </div>

      {/* Lines grid */}
      <div className="overflow-hidden rounded-lg border bg-white">
        <table className="w-full border-collapse text-[13px]">
          <thead className="bg-slate-50 text-left text-slate-700">
            <tr>
              <th className="px-3 py-2">Product</th>
              <th className="px-3 py-2 text-right">Btl Qty</th>
              <th className="px-3 py-2 text-right">Ctn Qty</th>
              <th className="px-3 py-2 text-right">Ctn Qty (eff)</th>
              <th className="px-3 py-2 text-right">Unit Price/Ctn</th>
              <th className="px-3 py-2 text-right">Line Total</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {lines.length === 0 && (<tr><td className="px-3 py-3 text-center" colSpan={7}>No lines yet</td></tr>)}
            {lines.map((l, i) => (
              <tr key={i}
                  className={`border-t ${rowSel===i ? 'bg-blue-50' : ''}`}
                  onClick={() => setRowSel(i)}>
                <td className="px-3 py-2">{l.productCode} — {l.name}</td>
                <td className="px-3 py-2 text-right">{l.btlQty ?? ''}</td>
                <td className="px-3 py-2 text-right">{l.ctnQty ?? ''}</td>
                <td className="px-3 py-2 text-right">{l.ctnQtyEff.toFixed(4)}</td>
                <td className="px-3 py-2 text-right">{l.unitPriceCtn.toFixed(2)}</td>
                <td className="px-3 py-2 text-right">{l.lineTotal.toFixed(2)}</td>
                <td className="px-3 py-2 text-right">
                  <button onClick={() => { setRowSel(i); removeSelected() }}
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 font-semibold">
            <tr>
              <td className="px-3 py-2 text-right" colSpan={5}>Gross</td>
              <td className="px-3 py-2 text-right">{gross.toFixed(2)}</td>
              <td></td>
            </tr>
            <tr>
              <td className="px-3 py-2 text-right" colSpan={5}>VAT (est.)</td>
              <td className="px-3 py-2 text-right">{(gross - gross/(1+VAT)).toFixed(2)}</td>
              <td></td>
            </tr>
            <tr>
              <td className="px-3 py-2 text-right" colSpan={5}>Net (ex VAT)</td>
              <td className="px-3 py-2 text-right">{(gross/(1+VAT)).toFixed(2)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Lookups */}
      {showCustLookup && (
        <Lookup
          title="Select Customer"
          rows={customers}
          columns={[
            { header: 'Code', render: (r: Customer) => r.cust_code, width:'140px' },
            { header: 'Name', render: (r: Customer) => r.cust_name },
            { header: 'Price Type', render: (r: Customer) => r.price_type, width:'120px' }
          ]}
          filterKeys={['cust_code','cust_name']}
          onChoose={(r: Customer) => { setCustCode(r.cust_code); setShowCustLookup(false) }}
          onClose={() => setShowCustLookup(false)}
        />
      )}

      {showProdLookup && (
        <Lookup
          title="Select Product"
          rows={products}
          columns={[
            { header: 'Code', render: (p: Product) => p.product_code, width:'160px' },
            { header: 'Name', render: (p: Product) => p.name },
            { header: 'Pack', render: (p: Product) => p.pack_unit, width:'80px' }
          ]}
          filterKeys={['product_code','name']}
          onChoose={(p: Product) => { setProductCode(p.product_code); setShowProdLookup(false) }}
          onClose={() => setShowProdLookup(false)}
        />
      )}
    </div>
  )
}
