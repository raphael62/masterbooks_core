import { Router } from 'express'
import { pool } from '../db'

const r = Router()

// GET /api/price/:code/:ptype/:date (YYYY-MM-DD)
r.get('/price/:code/:ptype/:date', async (req, res) => {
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
  const r1 = await pool.query(q, [code, ptype, date])
  if (!r1.rows.length) return res.status(404).json({ error: 'No price found' })
  res.json(r1.rows[0])
})

export default r
