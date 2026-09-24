const fs = require('fs');
const path = require('path');
const { getPool } = require('./pool');

async function migrate() {
  const pool = getPool();
  const dir = path.resolve(__dirname, '../../../db/migrations');
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  console.log('Running migrations in order:', files.join(', '));
  try {
    for (const f of files) {
      const p = path.join(dir, f);
      const sql = fs.readFileSync(p, 'utf-8');
      console.log('Applying', f);
      // split on ; at line ends to allow multiple statements; simple approach
      await pool.query(sql);
    }
    console.log('Migrations applied successfully.');
  } catch (err) {
    console.error('Migration error:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

migrate();
