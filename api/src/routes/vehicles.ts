import { Router } from 'express'
import { pool } from '../db'

const router = Router()

router.get('/', async (req, res) => {
  const includeInactive = String(req.query.include_inactive || '') === '1'
  const { rows } = await pool.query(
    `SELECT id, reg_no, description, is_active
     FROM vehicles
     WHERE $1::boolean OR is_active = true
     ORDER BY reg_no`,
    [includeInactive]
  )
  res.json(rows)
})

router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim()
  const { rows } = await pool.query(
    `SELECT id, reg_no, description, is_active
     FROM vehicles
     WHERE (reg_no ILIKE '%'||$1||'%' OR description ILIKE '%'||$1||'%')
       AND is_active = true
     ORDER BY reg_no
     LIMIT 50`,
    [q]
  )
  res.json(rows)
})

router.post('/', async (req, res) => {
  const { reg_no, description } = req.body || {}
  if (!reg_no) return res.status(400).json({ error: 'reg_no required' })
  const { rows } = await pool.query(
    `INSERT INTO vehicles (reg_no, description)
     VALUES ($1, $2) RETURNING id, reg_no, description, is_active`,
    [reg_no, description || null]
  )
  res.json(rows[0])
})

router.patch('/:id', async (req, res) => {
  const { id } = req.params
  const { reg_no, description, is_active } = req.body || {}
  const { rows } = await pool.query(
    `UPDATE vehicles
     SET reg_no = COALESCE($2, reg_no),
         description = COALESCE($3, description),
         is_active = COALESCE($4, is_active)
     WHERE id = $1
     RETURNING id, reg_no, description, is_active`,
    [id, reg_no, description, is_active]
  )
  if (!rows[0]) return res.status(404).json({ error: 'not found' })
  res.json(rows[0])
})

router.delete('/:id', async (req, res) => {
  const { id } = req.params
  const { rows } = await pool.query(
    `UPDATE vehicles SET is_active=false WHERE id=$1 RETURNING id`,
    [id]
  )
  if (!rows[0]) return res.status(404).json({ error: 'not found' })
  res.json({ ok: true })
})

export default router
