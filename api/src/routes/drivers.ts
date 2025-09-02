import { Router } from 'express'
import { pool } from '../db'

const router = Router()

router.get('/', async (req, res) => {
  const includeInactive = String(req.query.include_inactive || '') === '1'
  const { rows } = await pool.query(
    `SELECT id, name, phone, is_active
     FROM drivers
     WHERE $1::boolean OR is_active = true
     ORDER BY name`,
    [includeInactive]
  )
  res.json(rows)
})

router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim()
  const { rows } = await pool.query(
    `SELECT id, name, phone, is_active
     FROM drivers
     WHERE (name ILIKE '%'||$1||'%') AND is_active = true
     ORDER BY name
     LIMIT 50`,
    [q]
  )
  res.json(rows)
})

router.post('/', async (req, res) => {
  const { name, phone } = req.body || {}
  if (!name) return res.status(400).json({ error: 'name required' })
  const { rows } = await pool.query(
    `INSERT INTO drivers (name, phone)
     VALUES ($1, $2) RETURNING id, name, phone, is_active`,
    [name, phone || null]
  )
  res.json(rows[0])
})

router.patch('/:id', async (req, res) => {
  const { id } = req.params
  const { name, phone, is_active } = req.body || {}
  const { rows } = await pool.query(
    `UPDATE drivers
     SET name = COALESCE($2, name),
         phone = COALESCE($3, phone),
         is_active = COALESCE($4, is_active)
     WHERE id = $1
     RETURNING id, name, phone, is_active`,
    [id, name, phone, is_active]
  )
  if (!rows[0]) return res.status(404).json({ error: 'not found' })
  res.json(rows[0])
})

router.delete('/:id', async (req, res) => {
  const { id } = req.params
  const { rows } = await pool.query(
    `UPDATE drivers SET is_active=false WHERE id=$1 RETURNING id`,
    [id]
  )
  if (!rows[0]) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
