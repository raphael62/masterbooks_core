const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Load .env from the repo ROOT
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const sqlDir = path.join(__dirname, '..', 'sql');

(async () => {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  const client = await pool.connect();
  try {
    const files = fs.readdirSync(sqlDir).filter(f => f.endsWith('.sql')).sort();
    console.log('Applying SQL files:\n' + files.map(f => '  - ' + f).join('\n') + '\n');

    for (const file of files) {
      const sql = fs.readFileSync(path.join(sqlDir, file), 'utf8');
      console.log(`>>> ${file}`);
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('COMMIT');
      console.log(`✓ ${file}\n`);
    }
    console.log('All migrations applied.');
  } catch (e) {
    console.error('Migration failed:', e.message);
    try { await client.query('ROLLBACK'); } catch {}
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
})();
