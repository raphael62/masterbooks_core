import { Router } from 'express'
import { pool } from '../db'

const r = Router()

r.get('/health', async (_req, res) => {
  try {
    await pool.query('select 1')
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e) })
  }
})

export default r

