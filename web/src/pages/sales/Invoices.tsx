// web/src/pages/sales/Invoices.tsx
import { useState } from 'react';
import Modal from '../../components/Modal';
import InvoiceForm from './InvoiceForm';

export default function InvoicesPage() {
  const [open, setOpen] = useState(true); // auto open for convenience

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
        <h2>Sales Invoices</h2>
        <button className="btn" onClick={() => setOpen(true)}>New Invoice</button>
      </div>

      <Modal open={open} title="New Sales Invoice" onClose={() => setOpen(false)} width={1250}>
        <InvoiceForm onClose={() => setOpen(false)} onSaved={() => setOpen(false)} />
      </Modal>
    </div>
  );
}
