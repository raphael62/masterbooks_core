// web/src/config/modules.ts
export type ModuleKey =
  | 'dashboard'
  | 'purchases'
  | 'sales'
  | 'pos'
  | 'inventory'
  | 'production'
  | 'finance'
  | 'hr'
  | 'reports'
  | 'prefs';

export type SidebarItem = { label: string; path: string };
export type ModuleDef = {
  key: ModuleKey;
  label: string;
  base: string;
  menu: SidebarItem[];
};

export const modules: ModuleDef[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    base: '/dashboard',
    menu: [{ label: 'Overview', path: '.' }],
  },
  {
    key: 'purchases',
    label: 'Purchases',
    base: '/purchases',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Vendors', path: 'vendors' },
      { label: 'Purchase Orders', path: 'orders' },
      { label: 'Goods Receipts', path: 'receipts' },
      { label: 'Supplier Invoices', path: 'invoices' },
      { label: 'Purchase Returns', path: 'returns' },
      { label: 'Landed Cost (future)', path: 'landed' },
      { label: 'Reports', path: 'reports' },
    ],
  },
  {
    key: 'sales',
    label: 'Sales',
    base: '/sales',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Customers', path: 'customers' },
      { label: 'Orders / Invoices', path: 'invoices' },
      { label: 'Deliveries', path: 'deliveries' },
      { label: 'Returns', path: 'returns' },
      { label: 'Empties', path: 'empties' },
      { label: 'Price List', path: 'pricelist' },
      { label: 'Promotions', path: 'promos' },
      { label: 'Reports', path: 'reports' },
    ],
  },
  {
    key: 'pos',
    label: 'Point of Sale',
    base: '/pos',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Register (Sell)', path: 'register' },
      { label: 'Open/Close Shift', path: 'shifts' },
      { label: 'POS Orders', path: 'orders' },
      { label: 'Cashup Reports', path: 'cashup' },
    ],
  },
  {
    key: 'inventory',
    label: 'Inventory',
    base: '/inventory',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Products', path: 'products' }, // NOTE: relative path (no leading /)
      { label: 'Stock on Hand', path: 'stock' },
      { label: 'Stock Transactions', path: 'moves' },
      { label: 'Adjustments', path: 'adjustments' },
      { label: 'Transfers', path: 'transfers' },
      { label: 'Empties Ledger', path: 'empties' },
    ],
  },
  {
    key: 'production',
    label: 'Production',
    base: '/production',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Bill of Materials', path: 'bom' },
      { label: 'Production Orders', path: 'orders' },
      { label: 'Issue Materials', path: 'issue' },
      { label: 'Receive Finished Goods', path: 'receive' },
    ],
  },
  {
    key: 'finance',
    label: 'Accounting & Finance',
    base: '/finance',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Chart of Accounts', path: 'coa' },
      { label: 'Customer Payments (AR)', path: 'ar' },
      { label: 'Supplier Payments (AP) — future', path: 'ap' },
      { label: 'Bank Reconciliation — future', path: 'bankrec' },
      { label: 'AR Aging', path: 'ar-aging' },
      { label: 'AP Aging — future', path: 'ap-aging' },
      { label: 'GL Reports — future', path: 'gl' },
    ],
  },
  {
    key: 'hr',
    label: 'HR & Payroll',
    base: '/hr',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Employees', path: 'employees' },
      { label: 'Attendance', path: 'attendance' },
      { label: 'Payroll Runs', path: 'runs' },
      { label: 'Payslips', path: 'payslips' },
      { label: 'Deductions', path: 'deductions' },
    ],
  },
  {
    key: 'reports',
    label: 'Reports',
    base: '/reports',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Sales Reports', path: 'sales' },
      { label: 'Inventory Reports', path: 'inventory' },
      { label: 'Receivables', path: 'receivables' },
      { label: 'Empties', path: 'empties' },
      { label: 'Executives Performance', path: 'execs' },
    ],
  },
  {
    key: 'prefs',
    label: 'Preferences',
    base: '/prefs',
    menu: [
      { label: 'Overview', path: '.' },
      { label: 'Company Profile', path: 'company' },
      { label: 'Price Types', path: 'prices' },
      { label: 'Locations', path: 'locations' },
      { label: 'Business Execs', path: 'execs' },
      { label: 'Payment Accounts', path: 'payacc' },
      { label: 'Tax & VAT Settings', path: 'vat' },
      { label: 'Roles & Permissions', path: 'roles' },
      { label: 'API & Integrations', path: 'integrations' },
    ],
  },
];

export function findModuleByPath(pathname: string): ModuleDef | undefined {
  // first segment decides the module
  const seg = '/' + (pathname.split('/')[1] || '');
  return modules.find(m => m.base === seg);
}
