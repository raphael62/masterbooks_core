import 'dotenv/config'
import pg from 'pg'

(async () => {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  })
  const r = await pool.query('select current_database() db, current_user u, current_schema() s;')
  console.log(r.rows[0])
  await pool.end()
})().catch(e => console.error('DB error:', e.message))
