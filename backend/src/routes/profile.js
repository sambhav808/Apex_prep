const router = require('express').Router();
const auth = require('../middleware/auth');
const { getPool } = require('../db/pool');

// Get current user profile
router.get('/', auth, async (req, res) => {
  const pool = getPool();
  const { rows } = await pool.query('SELECT id, email, name, bio, avatar_url, headline, location, created_at FROM users WHERE id=$1', [req.user.id]);
  res.json(rows[0] || null);
});

// Update current user profile
router.patch('/', auth, async (req, res) => {
  const { name, bio, avatar_url, headline, location } = req.body;
  const pool = getPool();
  const { rows } = await pool.query(
    `UPDATE users SET
       name = COALESCE($2, name),
       bio = COALESCE($3, bio),
       avatar_url = COALESCE($4, avatar_url),
       headline = COALESCE($5, headline),
       location = COALESCE($6, location)
     WHERE id=$1
     RETURNING id, email, name, bio, avatar_url, headline, location, created_at`,
    [req.user.id, name, bio, avatar_url, headline, location]
  );
  res.json(rows[0]);
});

module.exports = router;