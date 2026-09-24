const router = require('express').Router();
const auth = require('../middleware/auth');
const { getPool } = require('../db/pool');
const recommender = require('../services/jobs/recommender');

// List jobs
router.get('/', auth, async (req, res) => {
  const pool = getPool();
  const { rows } = await pool.query('SELECT id, title, company, location, url FROM job_listings ORDER BY created_at DESC LIMIT 100');
  res.json(rows);
});

// Recommend jobs based on user profile
router.post('/recommendations', auth, async (req, res) => {
  const pool = getPool();
  const userId = req.user.id;
  const { profileText } = req.body; // optional override

  const recs = await recommender.recommendForUser(pool, userId, profileText);
  res.json(recs);
});

module.exports = router;