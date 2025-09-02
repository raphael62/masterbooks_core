import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import pg from 'pg'

const app = express()
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
})

app.get('/api/health', async (_req, res) => {
  try { await pool.query('select 1'); res.json({ ok: true }) }
  catch (e:any) { res.status(500).json({ ok:false, error:String(e) }) }
})

app.get('/api/products', async (_req, res) => {
  const r = await pool.query('select product_code, name, pack_unit from products order by name')
  res.json(r.rows)
})

app.get('/api/price/:code/:ptype/:date', async (req, res) => {
  const { code, ptype, date } = req.params
  const q = `
    SELECT unit_price_ctn, tax_rate
    FROM price_list
    WHERE product_code = $1
      AND price_type   = $2::price_type
      AND start_date  <= $3::date
      AND end_date    >= $3::date
    ORDER BY start_date DESC
    LIMIT 1
  `
  const r = await pool.query(q, [code, ptype, date])
  if (!r.rows.length) return res.status(404).json({ error: 'No price found' })
  res.json(r.rows[0])
})

// POST /api/compute-line  { productCode, priceType, invoiceDate, btlQty?, ctnQty? }
app.post('/api/compute-line', async (req, res) => {
  try {
    const { productCode, priceType, invoiceDate, btlQty, ctnQty } = req.body ?? {}
    if (!productCode || !priceType || !invoiceDate) {
      return res.status(400).json({ error: 'productCode, priceType, invoiceDate are required' })
    }
    // pack unit
    const p = await pool.query('select pack_unit from products where product_code = $1', [productCode])
    if (!p.rows.length) return res.status(404).json({ error: 'Unknown product' })
    const packUnit = Number(p.rows[0].pack_unit)

    // effective carton price
    const q = `
      SELECT unit_price_ctn, tax_rate
      FROM price_list
      WHERE product_code = $1
        AND price_type   = $2::price_type
        AND start_date  <= $3::date
        AND end_date    >= $3::date
      ORDER BY start_date DESC
      LIMIT 1
    `
    const pr = await pool.query(q, [productCode, priceType, invoiceDate])
    if (!pr.rows.length) return res.status(404).json({ error: 'No price found' })
    const unitPriceCtn = Number(pr.rows[0].unit_price_ctn)
    const taxRate = Number(pr.rows[0].tax_rate)

    const round4 = (x:number) => Math.round(x * 10000) / 10000
    const round2 = (x:number) => Math.round(x * 100) / 100

    const ctnQtyEff =
      typeof ctnQty === 'number' && !Number.isNaN(ctnQty)
        ? ctnQty
        : round4(Number(btlQty ?? 0) / packUnit)

    const lineTotal = round2(unitPriceCtn * ctnQtyEff)
    const vatPortion = round2(lineTotal - lineTotal / (1 + taxRate))
    const netExVat = round2(lineTotal - vatPortion)

    res.json({ productCode, priceType, packUnit,
      unitPriceCtn: unitPriceCtn.toFixed(4), taxRate, ctnQty: ctnQtyEff, lineTotal, vatPortion, netExVat })
  } catch (e:any) { res.status(500).json({ error: String(e.message || e) }) }
})

const port = Number(process.env.PORT || 8080)
app.listen(port, () => console.log('API listening on http://localhost:' + port))
