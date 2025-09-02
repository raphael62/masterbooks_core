// web/src/api/index.ts

/* ---------- Shared types ---------- */
export type PriceType = 'cost' | 'wholesale' | 'retail' | 'bottle';

export type Product = {
  product_code: string;
  name: string;
  pack_unit: number;
  vat_rate?: number;
  brand_code?: string | null;
};

export type Customer = {
  cust_code: string;
  name: string;
  phone?: string | null;
  address?: string | null;
};

export type PriceRow = {
  product_code: string;
  price_type: PriceType;
  price_per_ctn: number;
};

async function http<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

/* ---------- PRODUCTS ---------- */
export async function getProducts(): Promise<Product[]> {
  return http<Product[]>('/api/products');
}
export async function upsertProduct(p: Product): Promise<{ ok: true }> {
  return http<{ ok: true }>('/api/products', { method: 'POST', body: JSON.stringify(p) });
}
export async function deleteProduct(product_code: string): Promise<{ ok: true }> {
  return http<{ ok: true }>(`/api/products/${encodeURIComponent(product_code)}`, { method: 'DELETE' });
}

/* ---------- CUSTOMERS ---------- */
export async function getCustomers(): Promise<Customer[]> {
  return http<Customer[]>('/api/customers');
}
export async function upsertCustomer(c: Customer): Promise<{ ok: true }> {
  return http<{ ok: true }>('/api/customers', { method: 'POST', body: JSON.stringify(c) });
}
export async function deleteCustomer(cust_code: string): Promise<{ ok: true }> {
  return http<{ ok: true }>(`/api/customers/${encodeURIComponent(cust_code)}`, { method: 'DELETE' });
}

/* ---------- PRICES ---------- */
export async function getPrices(product_code?: string): Promise<PriceRow[]> {
  const url = product_code ? `/api/prices?product_code=${encodeURIComponent(product_code)}` : '/api/prices';
  return http<PriceRow[]>(url);
}
export async function upsertPrice(row: PriceRow): Promise<{ ok: true }> {
  return http<{ ok: true }>('/api/prices', { method: 'POST', body: JSON.stringify(row) });
}
export async function deletePrice(product_code: string, price_type: PriceType): Promise<{ ok: true }> {
  return http<{ ok: true }>('/api/prices', {
    method: 'DELETE',
    body: JSON.stringify({ product_code, price_type }),
  });
}

/* ---------- SALES: compute line & create order ---------- */

// Request body your /api/compute-line endpoint expects
export type ComputeLineRequest = {
  productCode: string;
  priceType: PriceType;
  invoiceDate: string;     // 'yyyy-mm-dd'
  btlQty?: number;         // bottles typed
  ctnQty?: number;         // cartons typed
  freeQty?: number;        // free cartons (promo)
};

// Response shape from /api/compute-line (keep it permissive so minor backend changes don't break the UI)
export type ComputeLineResponse = {
  productCode: string;
  priceType: PriceType;
  packUnit: number;
  unitPriceCtn: number;
  taxRate: number;
  btlQty: number;
  ctnQty: number;
  ctnQtyEff: number;       // effective ctn after freeQty
  lineTotal: number;       // tax-inc line total
  vatPortion: number;      // VAT part of the total
  netExVat: number;        // total minus VAT
} & Record<string, unknown>;

export async function computeLine(body: ComputeLineRequest): Promise<ComputeLineResponse> {
  return http<ComputeLineResponse>('/api/compute-line', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// Minimal order payload for /api/orders
export type OrderItemInput = {
  productCode: string;
  priceType: PriceType;
  btlQty?: number;
  ctnQty?: number;
  freeQty?: number;
};

export type CreateOrderRequest = {
  invoiceNo: string;
  invoiceDate: string;         // 'yyyy-mm-dd'
  custCode: string;
  custName?: string;
  salesRep?: string;
  locationOut?: string | number;
  notes?: string;
  tripStatus?: 'Active' | 'Hold' | 'Void';
  items: OrderItemInput[];
};

export type CreateOrderResponse = {
  id: string;
  invoiceNo: string;
  gross_amount: number;
  net_amount: number;
  cust_code: string;
  items: unknown;              // backend may serialize items; keep flexible
} & Record<string, unknown>;

export async function createOrder(payload: CreateOrderRequest): Promise<CreateOrderResponse> {
  return http<CreateOrderResponse>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
