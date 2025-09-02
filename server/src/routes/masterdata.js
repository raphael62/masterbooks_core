const { Router } = require('express');
const { pool } = require('../db');
const r = Router();

/* PRODUCTS */
r.get('/products', async (_req, res) => {
  const q = await pool.query(`SELECT product_code, name, pack_unit, vat_rate, brand_code FROM products ORDER BY product_code`);
  res.json(q.rows);
});
r.post('/products', async (req, res) => {
  const { product_code, name, pack_unit, vat_rate, brand_code } = req.body || {};
  if (!product_code || !name || !pack_unit) return res.status(400).json({ error: 'Missing fields' });
  await pool.query(
    `INSERT INTO products (product_code, name, pack_unit, vat_rate, brand_code)
     VALUES ($1,$2,$3,COALESCE($4,0.15),$5)
     ON CONFLICT (product_code) DO UPDATE
     SET name=EXCLUDED.name, pack_unit=EXCLUDED.pack_unit, vat_rate=EXCLUDED.vat_rate, brand_code=EXCLUDED.brand_code`,
    [product_code, name, pack_unit, vat_rate ?? 0.15, brand_code ?? null]
  );
  res.json({ ok: true });
});
r.delete('/products/:code', async (req, res) => {
  await pool.query(`DELETE FROM products WHERE product_code=$1`, [req.params.code]);
  res.json({ ok: true });
});

/* CUSTOMERS */
r.get('/customers', async (_req, res) => {
  const q = await pool.query(`SELECT cust_code, name, phone, address FROM customers ORDER BY cust_code`);
  res.json(q.rows);
});
r.post('/customers', async (req, res) => {
  const { cust_code, name, phone, address } = req.body || {};
  if (!cust_code || !name) return res.status(400).json({ error: 'Missing fields' });
  await pool.query(
    `INSERT INTO customers (cust_code, name, phone, address)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (cust_code) DO UPDATE
     SET name=EXCLUDED.name, phone=EXCLUDED.phone, address=EXCLUDED.address`,
    [cust_code, name, phone ?? null, address ?? null]
  );
  res.json({ ok: true });
});
r.delete('/customers/:code', async (req, res) => {
  await pool.query(`DELETE FROM customers WHERE cust_code=$1`, [req.params.code]);
  res.json({ ok: true });
});

/* PRICES */
r.get('/prices', async (req, res) => {
  const { product_code } = req.query;
  if (product_code) {
    const q = await pool.query(
      `SELECT product_code, price_type, price_per_ctn FROM product_prices WHERE product_code=$1 ORDER BY price_type`,
      [String(product_code)]
    );
    return res.json(q.rows);
  }
  const q = await pool.query(`SELECT product_code, price_type, price_per_ctn FROM product_prices ORDER BY product_code, price_type`);
  res.json(q.rows);
});
r.post('/prices', async (req, res) => {
  const { product_code, price_type, price_per_ctn } = req.body || {};
  if (!product_code || !price_type || price_per_ctn == null) return res.status(400).json({ error: 'Missing fields' });
  await pool.query(
    `INSERT INTO product_prices (product_code, price_type, price_per_ctn)
     VALUES ($1,$2,$3)
     ON CONFLICT (product_code, price_type) DO UPDATE SET price_per_ctn=EXCLUDED.price_per_ctn`,
    [product_code, price_type, price_per_ctn]
  );
  res.json({ ok: true });
});
r.delete('/prices', async (req, res) => {
  const { product_code, price_type } = req.body || {};
  if (!product_code || !price_type) return res.status(400).json({ error: 'Missing fields' });
  await pool.query(`DELETE FROM product_prices WHERE product_code=$1 AND price_type=$2`, [product_code, price_type]);
  res.json({ ok: true });
});

/* REF DATA */
r.get('/brand-categories', async (_req, res) => {
  const q = await pool.query(`SELECT code, name FROM brand_categories ORDER BY code`);
  res.json(q.rows);
});
r.post('/brand-categories', async (req, res) => {
  const { code, name } = req.body || {};
  if (!code || !name) return res.status(400).json({ error: 'Missing fields' });
  await pool.query(
    `INSERT INTO brand_categories (code, name) VALUES ($1,$2)
     ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name`,
    [code, name]
  );
  res.json({ ok: true });
});
r.delete('/brand-categories/:code', async (req, res) => {
  await pool.query(`DELETE FROM brand_categories WHERE code=$1`, [req.params.code]);
  res.json({ ok: true });
});

r.get('/sales-reps', async (_req, res) => {
  const q = await pool.query(`SELECT rep_code, name, phone, active FROM sales_reps ORDER BY rep_code`);
  res.json(q.rows);
});
r.post('/sales-reps', async (req, res) => {
  const { rep_code, name, phone, active } = req.body || {};
  if (!rep_code || !name) return res.status(400).json({ error: 'Missing fields' });
  await pool.query(
    `INSERT INTO sales_reps (rep_code, name, phone, active)
     VALUES ($1,$2,$3,COALESCE($4,TRUE))
     ON CONFLICT (rep_code) DO UPDATE SET name=EXCLUDED.name, phone=EXCLUDED.phone, active=EXCLUDED.active`,
    [rep_code, name, phone ?? null, active ?? true]
  );
  res.json({ ok: true });
});
r.delete('/sales-reps/:code', async (req, res) => {
  await pool.query(`DELETE FROM sales_reps WHERE rep_code=$1`, [req.params.code]);
  res.json({ ok: true });
});

r.get('/locations', async (_req, res) => {
  const q = await pool.query(`SELECT loc_code, name, address FROM locations ORDER BY loc_code`);
  res.json(q.rows);
});
r.post('/locations', async (req, res) => {
  const { loc_code, name, address } = req.body || {};
  if (!loc_code || !name) return res.status(400).json({ error: 'Missing fields' });
  await pool.query(
    `INSERT INTO locations (loc_code, name, address)
     VALUES ($1,$2,$3)
     ON CONFLICT (loc_code) DO UPDATE SET name=EXCLUDED.name, address=EXCLUDED.address`,
    [loc_code, name, address ?? null]
  );
  res.json({ ok: true });
});
r.delete('/locations/:code', async (req, res) => {
  await pool.query(`DELETE FROM locations WHERE loc_code=$1`, [req.params.code]);
  res.json({ ok: true });
});

r.get('/empty-types', async (_req, res) => {
  const q = await pool.query(`SELECT empty_code, name, pack_unit FROM empty_types ORDER BY empty_code`);
  res.json(q.rows);
});
r.post('/empty-types', async (req, res) => {
  const { empty_code, name, pack_unit } = req.body || {};
  if (!empty_code || !name) return res.status(400).json({ error: 'Missing fields' });
  await pool.query(
    `INSERT INTO empty_types (empty_code, name, pack_unit)
     VALUES ($1,$2,$3)
     ON CONFLICT (empty_code) DO UPDATE SET name=EXCLUDED.name, pack_unit=EXCLUDED.pack_unit`,
    [empty_code, name, pack_unit ?? null]
  );
  res.json({ ok: true });
});
r.delete('/empty-types/:code', async (req, res) => {
  await pool.query(`DELETE FROM empty_types WHERE empty_code=$1`, [req.params.code]);
  res.json({ ok: true });
});

/* PROMOTIONS for FreeQty */
r.get('/promotions', async (req, res) => {
  const on = String(req.query.on || '').slice(0, 10);
  if (!on) return res.json([]);
  const q = await pool.query(
    `SELECT product_code, buy_qty, free_qty, start_date, end_date, max_free_per_invoice
     FROM promotions
     WHERE is_active = TRUE
       AND start_date <= $1::date
       AND end_date   >= $1::date`,
    [on]
  );
  res.json(q.rows);
});

/* COMPUTE LINE (pricing) */
r.post('/compute/line', async (req, res) => {
  const { productCode, priceType, btlQty, ctnQty } = req.body || {};
  if (!productCode || !priceType) return res.status(400).json({ error: 'Missing productCode/priceType' });

  const prodQ = await pool.query(`SELECT pack_unit, vat_rate FROM products WHERE product_code=$1`, [productCode]);
  if (prodQ.rowCount === 0) return res.status(404).json({ error: 'Product not found' });

  const priceQ = await pool.query(
    `SELECT price_per_ctn FROM product_prices WHERE product_code=$1 AND price_type=$2`,
    [productCode, priceType]
  );
  if (priceQ.rowCount === 0) return res.status(404).json({ error: 'Price not found for type' });

  const packUnit = Number(prodQ.rows[0].pack_unit);
  const vatRate  = Number(prodQ.rows[0].vat_rate);
  const pricePerCtn = Number(priceQ.rows[0].price_per_ctn);

  const ctn = Number(ctnQty || 0);
  const btl = Number(btlQty || 0);
  const effCtn = ctn + (packUnit > 0 ? btl / packUnit : 0);

  const preTax  = pricePerCtn * effCtn;
  const vat     = preTax * vatRate;
  const incTax  = preTax + vat;

  res.json({
    productCode, priceType, packUnit,
    ctnQty: ctn, btlQty: btl,
    pricePerCtn, vatRate,
    lineTotal: incTax.toFixed(2),
    vatPortion: vat.toFixed(2)
  });
});

/* ORDERS: persist invoice (server recomputes) */
r.post('/orders', async (req, res) => {
  const {
    invoiceNo, invoiceDate, vatInvoice, tripStatus, notes,
    custCode, custName, salesRep, locationOut, items
  } = req.body || {};
  if (!invoiceNo || !invoiceDate || !Array.isArray(items)) {
    return res.status(400).json({ error: 'Missing header or items' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const insH = await client.query(
      `INSERT INTO orders (invoice_no, invoice_date, vat_invoice, trip_status, notes, cust_code, cust_name, sales_rep, location_out)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id`,
      [invoiceNo, invoiceDate, vatInvoice ?? null, tripStatus ?? 'Active', notes ?? null,
       custCode ?? null, custName ?? null, salesRep ?? null, locationOut ?? null]
    );
    const orderId = insH.rows[0].id;

    let lineNo = 1;
    for (const it of items) {
      const { productCode, itemName, priceType, btlQty=0, ctnQty=0, freeQty=0, discountPct=0 } = it;

      const prodQ = await client.query(`SELECT pack_unit, vat_rate FROM products WHERE product_code=$1`, [productCode]);
      if (prodQ.rowCount === 0) throw new Error(`Product not found: ${productCode}`);
      const packUnit = Number(prodQ.rows[0].pack_unit);
      const vatRate  = Number(prodQ.rows[0].vat_rate);

      const priceQ = await client.query(
        `SELECT price_per_ctn FROM product_prices WHERE product_code=$1 AND price_type=$2`,
        [productCode, priceType]
      );
      if (priceQ.rowCount === 0) throw new Error(`Price not found for ${productCode}/${priceType}`);
      const pricePerCtn = Number(priceQ.rows[0].price_per_ctn);

      const effCtn = Number(ctnQty) + (packUnit > 0 ? Number(btlQty) / packUnit : 0);

      const linePreTax = pricePerCtn * effCtn;
      const pct = Math.max(0, Math.min(Number(discountPct) || 0, 100));
      const preTaxAfterDisc = linePreTax * (1 - pct/100);
      const tax = preTaxAfterDisc * vatRate;
      const valueInc = preTaxAfterDisc + tax;

      const unitEx  = effCtn > 0 ? preTaxAfterDisc / effCtn : 0;
      const unitInc = effCtn > 0 ? valueInc / effCtn : 0;

      await client.query(
        `INSERT INTO order_lines
         (order_id, line_no, product_code, item_name, price_type, btl_qty, ctn_qty, free_qty, discount_pct,
          unit_ex_price, unit_inc_price, pre_tax, tax, value_inc)
         VALUES
         ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [orderId, lineNo++, productCode, itemName, priceType,
         Number(btlQty||0), Number(ctnQty||0), Number(freeQty||0), pct,
         unitEx, unitInc, preTaxAfterDisc, tax, valueInc]
      );
    }

    await client.query('COMMIT');
    res.json({ ok: true, orderId });
  } catch (e) {
    await client.query('ROLLBACK');
    if (String(e.message).includes('duplicate key value') && String(e.message).includes('invoice_no')) {
      return res.status(409).json({ error: 'Invoice number already exists' });
    }
    res.status(500).json({ error: e.message });
  } finally {
    client.release();
  }
});

module.exports = r;
