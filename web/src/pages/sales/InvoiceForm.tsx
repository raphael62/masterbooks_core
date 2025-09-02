import { useEffect, useMemo, useState } from 'react';
import './invoice.css';
import { computeLine, createOrder, getProducts, getCustomers } from '../../api';

type PriceType = 'cost' | 'wholesale' | 'retail' | 'bottle';

type Line = {
  productCode: string;
  productName: string;
  priceType: PriceType;
  btlQty?: number;
  ctnQty?: number;
  freeQty?: number;
  discountPct?: number;
  unitPriceEx?: number;
  preTax?: number;
  tax?: number;
  priceInc?: number;
  valueInc?: number;
};

type Form = {
  invoiceDate: string;
  invoiceNo: string;
  custCode: string;
  custName: string;
  locationOut: string;
  tripStatus: 'Active'|'Hold'|'Void';
  notes?: string;
  paymentTerms?: string;
  vehicleNo?: string;
  salesRepCode?: string;
  lines: Line[];
};

const todayISO = () => new Date().toISOString().slice(0,10);
const k = (d:string)=>`inv-seq:${d}`;
const previewSeq = (d:string)=> (Number(localStorage.getItem(k(d))||'0')+1);
const formatNo = (d:string,s:number)=> `${d}-${String(s).padStart(3,'0')}`;
const reserveNo = (d:string)=>{ const n=previewSeq(d); localStorage.setItem(k(d), String(n)); return formatNo(d,n); };

function emptyRow(): Line { return { productCode:'', productName:'', priceType:'wholesale' }; }

export default function InvoiceForm({ onClose, onSaved }: { onClose?:()=>void; onSaved?:()=>void; }) {
  const [form, setForm] = useState<Form>(() => {
    const date = todayISO();
    return {
      invoiceDate: date,
      invoiceNo: formatNo(date, previewSeq(date)),
      custCode: '', custName:'', locationOut:'10001', tripStatus:'Active',
      lines: [emptyRow(), emptyRow(), emptyRow()],
    };
  });

  useEffect(()=> {
    setForm(f => ({ ...f, invoiceNo: formatNo(f.invoiceDate, previewSeq(f.invoiceDate)) }));
  }, [form.invoiceDate]);

  function patchRow(i:number, p:Partial<Line>) {
    setForm(f => {
      const rows = f.lines.slice(); rows[i] = { ...rows[i], ...p }; return { ...f, lines: rows };
    });
  }
  function maybeAddRow(i:number){
    setForm(f=>{
      if(i >= f.lines.length-1 && (f.lines[i].productCode || f.lines[i].productName)) {
        return { ...f, lines: [...f.lines, emptyRow()] };
      }
      return f;
    });
  }

  // code <-> name
  async function setByCode(i:number, code:string){
    patchRow(i,{productCode:code});
    if(!code){ patchRow(i,{productName:''}); return; }
  const list = await getProducts();
    const hit = list.find((p:any)=>p.product_code===code) ?? list[0];
    if(hit){ patchRow(i,{productName: hit.name}); await recompute(i); }
    maybeAddRow(i);
  }
  async function setByName(i:number, name:string){
    patchRow(i,{productName:name});
    if(!name){ patchRow(i,{productCode:''}); return; }
  const list = await getProducts();
    const hit = list.find((p:any)=> (p.name||'').toLowerCase()===name.toLowerCase() ) ?? list[0];
    if(hit){ patchRow(i,{productCode: hit.product_code}); await recompute(i); }
    maybeAddRow(i);
  }

  async function recompute(i:number){
    const r = form.lines[i];
    if(!r.productCode) return;
    const payload = {
      productCode: r.productCode,
      priceType: r.priceType,
      invoiceDate: form.invoiceDate,
      btlQty: r.btlQty||0,
      ctnQty: r.ctnQty||0,
      discountPct: r.discountPct||0,
    };
    const c:any = await computeLine(payload); // TS-safe
    patchRow(i, {
      unitPriceEx: Number(c.unitPriceCtn ?? c.unitPrice ?? 0),
      preTax: Number(c.preTaxValue ?? c.preTax ?? 0),
      tax: Number(c.tax ?? 0),
      priceInc: Number(c.taxIncPrice ?? 0),
      valueInc: Number(c.taxIncValue ?? 0),
    });
  }

  async function onCustomerCodeChange(code:string){
    setForm(f=> ({...f, custCode: code}));
    if(!code){ setForm(f=>({...f, custName:''})); return; }
  const list = await getCustomers();
  const hit = list.find((c:any)=>c.cust_code===code) ?? list[0];
  if(hit) setForm(f=> ({...f, custName: hit.name ?? ''}));
  }

  const totals = useMemo(()=>{
    let pre=0,tax=0,inc=0,freeCtn=0;
    for(const r of form.lines){ pre+=Number(r.preTax||0); tax+=Number(r.tax||0); inc+=Number(r.valueInc||0); freeCtn+=Number(r.freeQty||0); }
    return { pre,tax,inc,freeCtn };
  },[form.lines]);

  async function save(){
    const invNo = reserveNo(form.invoiceDate);
    const payload = {
      invoiceNo: invNo, invoiceDate: form.invoiceDate,
      custCode: form.custCode ?? '', custName: form.custName ?? '',
      locationOut: form.locationOut, tripStatus: form.tripStatus,
      notes: form.notes ?? '',
      paymentTerms: form.paymentTerms ?? '',
      vehicleNo: form.vehicleNo ?? '',
      salesRepCode: form.salesRepCode ?? '',
      items: form.lines.filter(r=>r.productCode).map(r=>({
        productCode: r.productCode, priceType: r.priceType,
        btlQty: r.btlQty||0, ctnQty: r.ctnQty||0, freeQty: r.freeQty||0, discountPct: r.discountPct||0,
      })),
    };
    await createOrder(payload);
    setForm(f=>({...f, invoiceNo: invNo}));
    onSaved?.();
  }

  return (
    <div className="inv-wrap">
      <div className="inv-header">
        <div className="col">
          <label>Customer</label>
          <div className="two">
            <input placeholder="Code" value={form.custCode} onChange={e=>onCustomerCodeChange(e.target.value)} />
            <input placeholder="Name" value={form.custName} onChange={e=>setForm(f=>({...f, custName:e.target.value }))} />
          </div>

          <label>Location-Out</label>
          <input value={form.locationOut} onChange={e=>setForm(f=>({...f, locationOut:e.target.value}))} />

          <label>Invoice Date</label>
          <input type="date" value={form.invoiceDate} onChange={e=>setForm(f=>({...f, invoiceDate:e.target.value}))} />

          <label>Payment Terms</label>
          <select value={form['paymentTerms']||''} onChange={e=>setForm(f=>({...f, ['paymentTerms']: e.target.value}))}>
            <option value="">Select</option>
            <option>Net 7 Days</option><option>Net 14 Days</option><option>Cash</option>
          </select>

          <label>Vehicle No</label>
          <input value={form['vehicleNo']||''} onChange={e=>setForm(f=>({...f, ['vehicleNo']: e.target.value}))} />

          <label>Trip Status</label>
          <select value={form.tripStatus} onChange={e=>setForm(f=>({...f, tripStatus:e.target.value as any}))}>
            <option>Active</option><option>Hold</option><option>Void</option>
          </select>
        </div>

        <div className="col">
          <label>Sales Rep</label>
          <div className="two">
            <input placeholder="Code" value={form['salesRepCode']||''} onChange={e=>setForm(f=>({...f, ['salesRepCode']: e.target.value}))} />
            <select defaultValue=""><option value="">Select sales rep</option><option>SR001</option><option>SR002</option></select>
          </div>

          <label>Balance Outstd.</label><input value="0" readOnly />

          <label>Invoice No</label><input value={form.invoiceNo} readOnly />

          <label>VAT Invoice</label><input placeholder="" />

          <label>Driver’s Name</label><input placeholder="Select driver..." />

          <label>Notes</label>
          <input value={form.notes||''} onChange={e=>setForm(f=>({...f, notes:e.target.value}))} placeholder="Notes" />
        </div>
      </div>

      <div className="tabs"><button className="tab active">Sales Order</button><button className="tab">Field Sales</button></div>

      <div className="grid-wrap">
        <table className="grid">
          <thead>
          <tr>
            <th style={{width:110}}>Item Code</th>
            <th style={{width:260}}>Item Name</th>
            <th style={{width:120}}>Price Type</th>
            <th style={{width:90}}>BtlQty</th>
            <th style={{width:90}}>CtnQty</th>
            <th style={{width:90}}>Free Qty</th>
            <th style={{width:110}}>Discount %</th>
            <th style={{width:120}}>Price (Ex-Tax)</th>
            <th style={{width:120}}>Pre-tax Value</th>
            <th style={{width:100}}>Tax</th>
            <th style={{width:130}}>(Tax Inc) Price</th>
            <th style={{width:140}}>(Tax Inc) Value</th>
            <th style={{width:20}}></th>
          </tr>
          </thead>
          <tbody>
          {form.lines.map((r, i) => (
            <tr key={i}>
              <td><input value={r.productCode} placeholder="code" onChange={e=>setByCode(i, e.target.value)} /></td>
              <td><input value={r.productName} placeholder="name" onChange={e=>setByName(i, e.target.value)} /></td>
              <td>
                <select value={r.priceType} onChange={e=>{ patchRow(i,{priceType:e.target.value as PriceType}); recompute(i);} }>
                  <option value="wholesale">Wholesale</option><option value="retail">Retail</option><option value="cost">Cost</option><option value="bottle">Bottle</option>
                </select>
              </td>
              <td><input className="num" inputMode="numeric" value={r.btlQty ?? ''} onChange={e=>{patchRow(i,{btlQty:e.target.value===''?undefined:Number(e.target.value)});recompute(i);}} /></td>
              <td><input className="num" inputMode="numeric" value={r.ctnQty ?? ''} onChange={e=>{patchRow(i,{ctnQty:e.target.value===''?undefined:Number(e.target.value)});recompute(i);}} /></td>
              <td><input className="num" inputMode="numeric" value={r.freeQty ?? ''} onChange={e=>patchRow(i,{freeQty:e.target.value===''?undefined:Number(e.target.value)})} /></td>
              <td><input className="num" inputMode="numeric" value={r.discountPct ?? ''} onChange={e=>{patchRow(i,{discountPct:e.target.value===''?undefined:Number(e.target.value)});recompute(i);}} /></td>
              <td className="ro">{(r.unitPriceEx ?? 0).toFixed(2)}</td>
              <td className="ro">{(r.preTax ?? 0).toFixed(2)}</td>
              <td className="ro">{(r.tax ?? 0).toFixed(2)}</td>
              <td className="ro">{(r.priceInc ?? 0).toFixed(2)}</td>
              <td className="ro">{(r.valueInc ?? 0).toFixed(2)}</td>
              <td className="del">{r.productCode && <button className="x" onClick={()=>setForm(f=>({...f, lines:f.lines.filter((_,idx)=>idx!==i)}))}>×</button>}</td>
            </tr>
          ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={8} className="totals-label">Totals <span className="free-note">Free Qty (ctn): {totals.freeCtn}</span></td>
              <td className="ro">{totals.pre.toFixed(2)}</td>
              <td className="ro">{totals.tax.toFixed(2)}</td>
              <td colSpan={2} className="ro">{totals.inc.toFixed(2)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="actions">
        <button className="btn" onClick={save}>Save</button>
        <button className="btn" onClick={() => { save(); setForm(f=>({...f, lines:[emptyRow(),emptyRow(),emptyRow()]})); }}>Save &amp; New</button>
        <button className="btn">Print</button>
        <button className="btn">Delete</button>
        <button className="btn" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}
