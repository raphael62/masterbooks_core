import { Router } from 'express'
import { pool } from '../db'

const r = Router()

r.get('/products', async (_req, res) => {
  const q = 'select product_code, name, pack_unit from products order by name'
  const { rows } = await pool.query(q)
  res.json(rows)
})

export default r
