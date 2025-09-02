import { Router } from 'express'
import { pool } from '../db'

const router = Router()

router.get('/', async (req, res) => {
  const includeInactive = String(req.query.include_inactive || '') === '1'
  const { rows } = await pool.query(
    `SELECT id, label, net_days, is_active
     FROM payment_terms
     WHERE $1::boolean OR is_active = true
     ORDER BY label`,
    [includeInactive]
  )
  res.json(rows)
})

router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim()
  const { rows } = await pool.query(
    `SELECT id, label, net_days, is_active
     FROM payment_terms
     WHERE (label ILIKE '%'||$1||'%') AND is_active = true
     ORDER BY label
     LIMIT 50`,
    [q]
  )
  res.json(rows)
})

router.post('/', async (req, res) => {
  const { label, net_days = 0 } = req.body || {}
  if (!label) return res.status(400).json({ error: 'label required' })
  const { rows } = await pool.query(
    `INSERT INTO payment_terms (label, net_days)
     VALUES ($1, $2) RETURNING id, label, net_days, is_active`,
    [label, net_days]
  )
  res.json(rows[0])
})

router.patch('/:id', async (req, res) => {
  const { id } = req.params
  const { label, net_days, is_active } = req.body || {}
  const { rows } = await pool.query(
    `UPDATE payment_terms
     SET label = COALESCE($2, label),
         net_days = COALESCE($3, net_days),
         is_active = COALESCE($4, is_active)
     WHERE id = $1
     RETURNING id, label, net_days, is_active`,
    [id, label, net_days, is_active]
  )
  if (!rows[0]) return res.status(404).json({ error: 'not found' })
  res.json(rows[0])
})

router.delete('/:id', async (req, res) => {
  const { id } = req.params
  const { rows } = await pool.query(
    `UPDATE payment_terms SET is_active=false WHERE id=$1 RETURNING id`,
    [id]
  )
  if (!rows[0]) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
