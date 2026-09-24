const { Pool } = require('pg');
require('dotenv').config();

// Deprecated: this file is kept for backward compatibility. Prefer src/db/pool.js
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
      user: process.env.PGUSER,
      host: process.env.PGHOST || 'localhost',
      database: process.env.PGDATABASE,
      password: process.env.PGPASSWORD,
      port: process.env.PGPORT ? parseInt(process.env.PGPORT, 10) : 5432,
    });

module.exports = pool;
