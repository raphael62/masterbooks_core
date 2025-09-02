INSERT INTO products (product_code, name, pack_unit, vat_rate, brand_code) VALUES
('WW-1.5L-CTN', 'Water 1.5L', 12, 0.1500, 'WATER'),
('SS-500ML-CTN', 'Soda 500ml', 24, 0.1500, 'SODA')
ON CONFLICT (product_code) DO NOTHING;

INSERT INTO customers (cust_code, name, phone, address) VALUES
('CUST-001','Abundant Stores','0244000001','Accra'),
('CUST-002','Sunrise Mart','0244000002','Kumasi')
ON CONFLICT (cust_code) DO NOTHING;

INSERT INTO product_prices (product_code, price_type, price_per_ctn) VALUES
('WW-1.5L-CTN','cost',80.00),
('WW-1.5L-CTN','wholesale',100.00),
('WW-1.5L-CTN','retail',110.00),
('WW-1.5L-CTN','bottle',120.00),
('SS-500ML-CTN','cost',70.00),
('SS-500ML-CTN','wholesale',90.00),
('SS-500ML-CTN','retail',100.00),
('SS-500ML-CTN','bottle',110.00)
ON CONFLICT DO NOTHING;

INSERT INTO promotions (product_code, buy_qty, free_qty, start_date, end_date, max_free_per_invoice, is_active)
VALUES ('WW-1.5L-CTN', 10, 1, CURRENT_DATE - INTERVAL '5 day', CURRENT_DATE + INTERVAL '60 day', 50, TRUE)
ON CONFLICT DO NOTHING;
