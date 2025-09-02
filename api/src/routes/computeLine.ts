import { Router } from 'express'
import { pool } from '../db'

const r = Router()

// POST /api/compute-line
// body: { productCode, priceType, invoiceDate, btlQty?, ctnQty? }
r.post('/compute-line', async (req, res) => {
  try {
    const { productCode, priceType, invoiceDate, btlQty, ctnQty } = req.body ?? {}
    if (!productCode || !priceType || !invoiceDate) {
      return res.status(400).json({ error: 'productCode, priceType, invoiceDate are required' })
    }

    // 1) pack unit (bottles per carton)
    const p = await pool.query('select pack_unit from products where product_code = $1', [productCode])
    if (!p.rows.length) return res.status(404).json({ error: 'Unknown product' })
    const packUnit = Number(p.rows[0].pack_unit)

    // 2) effective price per carton (VAT-inclusive)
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

    // 3) quantities
    const round4 = (x:number) => Math.round(x * 10000) / 10000
    const round2 = (x:number) => Math.round(x * 100) / 100

    const ctnQtyEff =
      typeof ctnQty === 'number' && !Number.isNaN(ctnQty)
        ? ctnQty
        : round4(Number(btlQty ?? 0) / packUnit)

    // 4) totals
    const lineTotal = round2(unitPriceCtn * ctnQtyEff)
    const vatPortion = round2(lineTotal - lineTotal / (1 + taxRate))
    const netExVat = round2(lineTotal - vatPortion)

    res.json({
      productCode, priceType, packUnit,
      unitPriceCtn: unitPriceCtn.toFixed(4), taxRate,
      ctnQty: ctnQtyEff, lineTotal, vatPortion, netExVat
    })
  } catch (e:any) {
    res.status(500).json({ error: String(e.message || e) })
  }
})

export default r
