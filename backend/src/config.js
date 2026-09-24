require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-env',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  aiProvider: (process.env.AI_PROVIDER || 'openai').toLowerCase(),
  openaiApiKey: process.env.OPENAI_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
  assemblyaiApiKey: process.env.ASSEMBLYAI_API_KEY,
  db: {
    // Prefer DATABASE_URL; else use individual PG* vars
    connectionString: process.env.DATABASE_URL || undefined,
    user: process.env.PGUSER,
    host: process.env.PGHOST,
    database: process.env.PGDATABASE,
    password: process.env.PGPASSWORD,
    port: process.env.PGPORT ? parseInt(process.env.PGPORT, 10) : undefined,
    ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : undefined,
  },
};

module.exports = config;
