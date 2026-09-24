const { Pool } = require('pg');
const config = require('../config');

let pool;

function getPool() {
  if (pool) return pool;
  if (config.db.connectionString) {
    pool = new Pool({ connectionString: config.db.connectionString, ssl: config.db.ssl });
  } else {
    pool = new Pool({
      user: config.db.user,
      host: config.db.host,
      database: config.db.database,
      password: config.db.password,
      port: config.db.port || 5432,
      ssl: config.db.ssl,
    });
  }
  return pool;
}

module.exports = { getPool };