import fs from 'fs'
import pg from 'pg'
import 'dotenv/config'

const sql = fs.readFileSync('db/init.sql', 'utf8')

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
})

const main = async () => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(sql)
    await client.query('COMMIT')
    console.log('✅ DB initialized successfully.')
  } catch (e) {
    await client.query('ROLLBACK')
    console.error('❌ Init failed:', e.message)
  } finally {
    client.release()
    await pool.end()
  }
}

main().catch(e => { console.error('❌ Connection failed:', e.message) })
