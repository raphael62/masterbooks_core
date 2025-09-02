import { Router } from 'express'
import { pool } from '../db'

const router = Router()

// list (existing behavior is fine)
router.get('/', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT cust_code, cust_name, price_type FROM customers ORDER BY cust_name`
  )
  res.json(rows)
})

// unified finder: /api/customers/find?code=... OR ?name=...
router.get('/find', async (req, res) => {
  const code = String(req.query.code || '').trim()
  const name = String(req.query.name || '').trim()
  if (!code && !name) return res.json(null)

  if (code) {
    const { rows } = await pool.query(
      `SELECT cust_code, cust_name, price_type
       FROM customers WHERE cust_code = $1`,
      [code]
    )
    return res.json(rows[0] || null)
  }

  // name search: exact first, else first ilike
  let { rows } = await pool.query(
    `SELECT cust_code, cust_name, price_type
     FROM customers
     WHERE cust_name = $1
     ORDER BY cust_name
     LIMIT 1`,
    [name]
  )
  if (rows[0]) return res.json(rows[0])

  ;({ rows } = await pool.query(
    `SELECT cust_code, cust_name, price_type
     FROM customers
     WHERE cust_name ILIKE '%'||$1||'%'
     ORDER BY cust_name
     LIMIT 1`,
    [name]
  ))
  return res.json(rows[0] || null)
})

// free text search for lookup
router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim()
  const { rows } = await pool.query(
    `SELECT cust_code, cust_name, price_type
     FROM customers
     WHERE cust_code ILIKE '%'||$1||'%' OR cust_name ILIKE '%'||$1||'%'
     ORDER BY cust_name
     LIMIT 50`,
    [q]
  )
  res.json(rows)
})

export default router
