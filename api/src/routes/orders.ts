import { Router } from 'express'
import { pool } from '../db'

const r = Router()

// POST /api/orders
// body: { invoiceDate, custCode, priceType, items: [{ productCode, btlQty?, ctnQty? }] }
r.post('/orders', async (req, res) => {
  const client = await pool.connect()
  try {
    const { invoiceDate, custCode, priceType, items } = req.body ?? {}

    if (!invoiceDate || !custCode || !priceType || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'invoiceDate, custCode, priceType, items[] required' })
    }

    await client.query('BEGIN')

    // 1) customer
    const c = await client.query('select id from customers where cust_code=$1', [custCode])
    if (!c.rows.length) throw new Error(`Unknown customer ${custCode}`)
    const custId = c.rows[0].id

    // 2) simple unique invoice no (timestamp-based). Replace later with your preferred scheme.
    const invoiceNo = `INV-${Date.now()}`

    const ord = await client.query(
      `insert into orders (invoice_no, invoice_date, cust_id, gross_amount, discount_amount, net_amount)
       values ($1, $2::date, $3, 0, 0, 0)
       returning id`,
      [invoiceNo, invoiceDate, custId]
    )
    const orderId = ord.rows[0].id

    let gross = 0

    // 3) items
    for (const it of items) {
      const { productCode, btlQty, ctnQty } = it

      // product + pack
      const p = await client.query('select id, pack_unit from products where product_code=$1', [productCode])
      if (!p.rows.length) throw new Error(`Unknown product ${productCode}`)
      const productId = p.rows[0].id
      const packUnit = Number(p.rows[0].pack_unit)

      // effective price per carton for date + type
      const qPrice = `
        SELECT unit_price_ctn, tax_rate
        FROM price_list
        WHERE product_code = $1
          AND price_type   = $2::price_type
          AND start_date  <= $3::date
          AND end_date    >= $3::date
        ORDER BY start_date DESC
        LIMIT 1
      `
      const pr = await client.query(qPrice, [productCode, priceType, invoiceDate])
      if (!pr.rows.length) throw new Error(`No price for ${productCode} / ${priceType}`)
      const unitPriceCtn = Number(pr.rows[0].unit_price_ctn)
      const taxRate = Number(pr.rows[0].tax_rate)

      const round4 = (x:number) => Math.round(x * 10000) / 10000
      const round2 = (x:number) => Math.round(x * 100) / 100

      const ctnQtyEff = (typeof ctnQty === 'number' && !Number.isNaN(ctnQty))
        ? ctnQty
        : round4(Number(btlQty ?? 0) / packUnit)

      const lineTotal = round2(unitPriceCtn * ctnQtyEff)

      await client.query(
        `insert into order_items
           (order_id, product_id, btl_qty, ctn_qty, unit_price_ctn, tax_rate, line_total)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [orderId, productId, btlQty ?? 0, ctnQtyEff, unitPriceCtn, taxRate, lineTotal]
      )

      gross += lineTotal
    }

    // 4) finalize totals (no discounts yet)
    await client.query(
      `update orders set gross_amount=$1, discount_amount=0, net_amount=$1 where id=$2`,
      [gross, orderId]
    )

    await client.query('COMMIT')
    res.json({ invoiceNo, orderId, gross })
  } catch (e:any) {
    await client.query('ROLLBACK')
    res.status(400).json({ error: String(e.message || e) })
  } finally {
    client.release()
  }
})

// GET /api/orders/:invoiceNo
r.get('/orders/:invoiceNo', async (req, res) => {
  const { invoiceNo } = req.params
  const ord = await pool.query(
    `select o.id, o.invoice_no, o.invoice_date, o.gross_amount, o.net_amount,
            c.cust_code, c.cust_name
     from orders o join customers c on c.id=o.cust_id
     where o.invoice_no=$1`,
    [invoiceNo]
  )
  if (!ord.rows.length) return res.status(404).json({ error: 'Not found' })

  const items = await pool.query(
    `select p.product_code, p.name, oi.btl_qty, oi.ctn_qty,
            oi.unit_price_ctn, oi.tax_rate, oi.line_total
     from order_items oi
     join products p on p.id=oi.product_id
     where oi.order_id=$1`,
    [ord.rows[0].id]
  )
  res.json({ ...ord.rows[0], items: items.rows })
})

export default r
