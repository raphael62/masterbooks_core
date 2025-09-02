CREATE TABLE IF NOT EXISTS brand_categories (
  code       TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS brand_code TEXT REFERENCES brand_categories(code);

CREATE TABLE IF NOT EXISTS sales_reps (
  rep_code   TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  phone      TEXT,
  active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS locations (
  loc_code   TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  address    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS empty_types (
  empty_code TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  pack_unit  INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO brand_categories (code, name) VALUES
('WATER','Water'), ('SODA','Soda')
ON CONFLICT DO NOTHING;

INSERT INTO sales_reps (rep_code, name, phone, active) VALUES
('SR-001','Kwame Mensah','0200000001', TRUE),
('SR-002','Akosua Boateng','0200000002', TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO locations (loc_code, name, address) VALUES
('10001','Main Warehouse','Accra'),
('10002','Kumasi Depot','Kumasi')
ON CONFLICT DO NOTHING;

INSERT INTO empty_types (empty_code, name, pack_unit) VALUES
('BTL-12','Bottle Return x12',12),
('CRT-24','Crate x24',24)
ON CONFLICT DO NOTHING;
