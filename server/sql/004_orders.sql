CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_no   TEXT NOT NULL UNIQUE,
  invoice_date DATE NOT NULL,
  vat_invoice  TEXT,
  trip_status  TEXT NOT NULL DEFAULT 'Active',
  notes        TEXT,
  cust_code    TEXT REFERENCES customers(cust_code),
  cust_name    TEXT,
  sales_rep    TEXT,
  location_out TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  line_no      INTEGER NOT NULL,
  product_code TEXT NOT NULL REFERENCES products(product_code),
  item_name    TEXT NOT NULL,
  price_type   TEXT NOT NULL CHECK (price_type IN ('cost','wholesale','retail','bottle')),
  btl_qty      NUMERIC(12,3) NOT NULL DEFAULT 0,
  ctn_qty      NUMERIC(12,3) NOT NULL DEFAULT 0,
  free_qty     NUMERIC(12,3) NOT NULL DEFAULT 0,
  discount_pct NUMERIC(6,3)  NOT NULL DEFAULT 0,
  unit_ex_price NUMERIC(12,2),
  unit_inc_price NUMERIC(12,2),
  pre_tax      NUMERIC(14,2),
  tax          NUMERIC(14,2),
  value_inc    NUMERIC(14,2)
);

CREATE INDEX IF NOT EXISTS idx_order_lines_order ON order_lines(order_id);
