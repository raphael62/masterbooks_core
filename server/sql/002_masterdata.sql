CREATE TABLE IF NOT EXISTS products (
  product_code TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  pack_unit    INTEGER NOT NULL,
  vat_rate     NUMERIC(5,4) NOT NULL DEFAULT 0.1500,
  brand_code   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  cust_code  TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  phone      TEXT,
  address    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_prices (
  id SERIAL PRIMARY KEY,
  product_code   TEXT NOT NULL REFERENCES products(product_code) ON DELETE CASCADE,
  price_type     TEXT NOT NULL CHECK (price_type IN ('cost','wholesale','retail','bottle')),
  price_per_ctn  NUMERIC(12,2) NOT NULL,
  UNIQUE (product_code, price_type)
);
