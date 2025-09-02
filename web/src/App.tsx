// web/src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ModuleLayout from './layouts/ModuleLayout';
import InvoicesPage from './pages/sales/Invoices';

// You likely already have these; stubs keep the router happy
const Overview = () => <div>Overview</div>;
const Customers = () => <div>Customers (stub for now)</div>;
const Products = () => <div>Products (stub for now)</div>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<ModuleLayout />}>
          <Route index element={<Navigate to="/sales" replace />} />

          <Route path="sales">
            <Route index element={<Overview />} />
            <Route path="invoices" element={<InvoicesPage />} />
            <Route path="customers" element={<Customers />} />
          </Route>

          <Route path="inventory">
            <Route index element={<Overview />} />
            <Route path="products" element={<Products />} />
          </Route>

          <Route path="dashboard" element={<Overview />} />
          <Route path="purchases" element={<Overview />} />
          <Route path="pos" element={<Overview />} />
          <Route path="production" element={<Overview />} />
          <Route path="finance" element={<Overview />} />
          <Route path="hr" element={<Overview />} />
          <Route path="reports" element={<Overview />} />
          <Route path="prefs" element={<Overview />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
