CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname='price_type') THEN
    DROP TYPE price_type;
  END IF;
END $$;

CREATE TYPE price_type AS ENUM ('cost','wholesale','retail','bottle');

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_code text NOT NULL UNIQUE,
  name text NOT NULL,
  pack_unit integer NOT NULL,
  empties_price numeric(18,2),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cust_code text NOT NULL UNIQUE,
  cust_name text NOT NULL,
  business_name text,
  price_type price_type NOT NULL DEFAULT 'retail',
  credit_limit numeric(18,2) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS price_list (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_code text NOT NULL REFERENCES products(product_code) ON DELETE CASCADE,
  price_type price_type NOT NULL,
  unit_price_ctn numeric(18,4) NOT NULL,
  tax_rate numeric(5,4) NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL DEFAULT DATE '2099-12-31',
  CONSTRAINT chk_dates CHECK (start_date <= end_date)
);

CREATE INDEX IF NOT EXISTS ix_price_list_lookup
  ON price_list(product_code, price_type, start_date, end_date);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_no text NOT NULL UNIQUE,
  invoice_date date NOT NULL,
  delivery_date date,
  cust_id uuid NOT NULL REFERENCES customers(id),
  vat_invoice_no text,
  gross_amount numeric(18,2) NOT NULL DEFAULT 0,
  discount_amount numeric(18,2) NOT NULL DEFAULT 0,
  net_amount numeric(18,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id),
  btl_qty integer NOT NULL DEFAULT 0,
  ctn_qty numeric(18,4) NOT NULL DEFAULT 0,
  unit_price_ctn numeric(18,4) NOT NULL,
  tax_rate numeric(5,4) NOT NULL,
  discount_rate numeric(5,4) NOT NULL DEFAULT 0,
  free_qty integer NOT NULL DEFAULT 0,
  line_total numeric(18,2) NOT NULL DEFAULT 0
);

INSERT INTO products (product_code, name, pack_unit, empties_price)
VALUES ('GG-STAR-CTN','Guinness Stout Carton',24,50.00),
       ('WW-1.5L-CTN','Water 1.5L Carton',12,0.00)
ON CONFLICT (product_code) DO NOTHING;

INSERT INTO customers (cust_code, cust_name, price_type, credit_limit)
VALUES ('CUST-001','Kojo Retail', 'retail', 1000),
       ('CUST-002','Ama Wholesale', 'wholesale', 5000)
ON CONFLICT (cust_code) DO NOTHING;

INSERT INTO price_list (product_code, price_type, unit_price_ctn, tax_rate, start_date)
VALUES
  ('WW-1.5L-CTN','retail', 100.00, 0.1525, CURRENT_DATE),
  ('WW-1.5L-CTN','bottle', 120.00, 0.1525, CURRENT_DATE),
  ('WW-1.5L-CTN','wholesale', 90.00, 0.1525, CURRENT_DATE),
  ('GG-STAR-CTN','retail', 250.00, 0.1525, CURRENT_DATE),
  ('GG-STAR-CTN','bottle', 270.00, 0.1525, CURRENT_DATE)
ON CONFLICT DO NOTHING;

-- === Reference tables for invoice dropdowns =============================

CREATE TABLE IF NOT EXISTS payment_terms (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label        text NOT NULL UNIQUE,
  net_days     integer NOT NULL DEFAULT 0,
  is_active    boolean NOT NULL DEFAULT true,
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS drivers (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL UNIQUE,
  phone        text,
  is_active    boolean NOT NULL DEFAULT true,
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS vehicles (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reg_no       text NOT NULL UNIQUE,
  description  text,
  is_active    boolean NOT NULL DEFAULT true,
  created_at   timestamptz DEFAULT now()
);

-- seeds
INSERT INTO payment_terms (label, net_days) VALUES ('Net 7 Days',7) ON CONFLICT DO NOTHING;
INSERT INTO payment_terms (label, net_days) VALUES ('Cash',0)      ON CONFLICT DO NOTHING;

INSERT INTO drivers (name)  VALUES ('Eddie') ON CONFLICT DO NOTHING;
INSERT INTO drivers (name)  VALUES ('Sammy') ON CONFLICT DO NOTHING;

INSERT INTO vehicles (reg_no) VALUES ('GR 3611-23') ON CONFLICT DO NOTHING;

