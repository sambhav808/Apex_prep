const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db/pool');
const config = require('../config');
const router = require('express').Router();

router.post('/signup', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email_password_required' });
  const pool = getPool();
  const existing = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
  if (existing.rows.length) return res.status(409).json({ error: 'email_in_use' });
  const hash = await bcrypt.hash(password, 10);
  const id = uuidv4();
  await pool.query('INSERT INTO users (id, email, password_hash, name) VALUES ($1,$2,$3,$4)', [id, email, hash, name || null]);
  const token = jwt.sign({ sub: id, email }, config.jwtSecret, { expiresIn: '7d' });
  res.json({ token, user: { id, email, name } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const pool = getPool();
  const { rows } = await pool.query('SELECT id, password_hash, name FROM users WHERE email=$1', [email]);
  if (!rows.length) return res.status(401).json({ error: 'invalid_credentials' });
  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'invalid_credentials' });
  const token = jwt.sign({ sub: user.id, email }, config.jwtSecret, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email, name: user.name } });
});

module.exports = router;