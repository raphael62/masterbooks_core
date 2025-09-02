import { useState } from 'react'
import { Search } from 'lucide-react'
import Lookup from './Lookup'
import type { Customer } from '../api'
import { findCustomerByCode, findCustomerByName, searchCustomers } from '../api'

export default function CustomerCodeName({
  code, name, onPick,
}: {
  code?: string
  name?: string
  onPick: (c: Customer | null) => void
}) {
  const [custCode, setCustCode] = useState(code || '')
  const [custName, setCustName] = useState(name || '')
  const [showLookup, setShowLookup] = useState(false)
  const [rows, setRows] = useState<Customer[]>([])
  

  async function blurCode() {
    if (!custCode.trim()) return
    const c = await findCustomerByCode(custCode.trim())
    if (c) { setCustName(c.cust_name); onPick(c) }
    else {
      const r = await searchCustomers(custCode.trim())
        setRows(r); setShowLookup(true)
        }
  }

  async function blurName() {
    if (!custName.trim()) return
    const c = await findCustomerByName(custName.trim())
    if (c) { setCustCode(c.cust_code); onPick(c) }
    else {
      const r = await searchCustomers(custName.trim())
        setRows(r); setShowLookup(true)
    }
  }

  async function openLookup() {
    const r = await searchCustomers(custCode || custName || '')
    setRows(r); setShowLookup(true)
  }

  return (
    <>
      <div className="grid grid-cols-[140px_1fr] gap-2">
        <div className="flex gap-2">
          <input
            value={custCode}
            onChange={(e) => setCustCode(e.target.value)}
            onBlur={blurCode}
            placeholder="Code"
            className="h-9 w-[100px] flex-1 rounded-md border border-slate-300 px-2 text-sm"
          />
          <button className="h-9 rounded-md border border-slate-300 p-2" onClick={openLookup}>
            <Search className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2">
          <input
            value={custName}
            onChange={(e) => setCustName(e.target.value)}
            onBlur={blurName}
            placeholder="Customer"
            className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm"
          />
          <button className="h-9 rounded-md border border-slate-300 p-2" onClick={openLookup}>
            <Search className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showLookup && (
        <Lookup
          title="Select Customer"
          rows={rows}
          columns={[
            { header: 'Code',  render: (r: Customer) => r.cust_code, width: '140px' },
            { header: 'Name',  render: (r: Customer) => r.cust_name },
            { header: 'Price', render: (r: Customer) => r.price_type, width: '120px' },
          ]}
          filterKeys={['cust_code', 'cust_name']}
          onChoose={(r: Customer) => {
            setCustCode(r.cust_code); setCustName(r.cust_name); onPick(r); setShowLookup(false)
          }}
          onClose={() => setShowLookup(false)}
        />
      )}
    </>
  )
}
