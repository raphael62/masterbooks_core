CREATE TABLE IF NOT EXISTS promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_code TEXT NOT NULL REFERENCES products(product_code) ON DELETE CASCADE,
  buy_qty      INTEGER NOT NULL,
  free_qty     INTEGER NOT NULL,
  start_date   DATE NOT NULL,
  end_date     DATE NOT NULL,
  max_free_per_invoice INTEGER,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_promotions_active
  ON promotions (product_code, start_date, end_date)
  WHERE is_active;
