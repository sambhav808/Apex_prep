const router = require('express').Router();
const auth = require('../middleware/auth');
const { getPool } = require('../db/pool');

// Recent activity combining interview and resume events
router.get('/', auth, async (req, res) => {
  const pool = getPool();
  const userId = req.user.id;
  const { rows: interviews } = await pool.query(
    `SELECT 'interview' AS type, id, overall_score AS score, created_at, role
     FROM interview_results WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20`,
    [userId]
  );
  const { rows: resumes } = await pool.query(
    `SELECT 'resume' AS type, id, analysis->>'overallScore' AS score, created_at, role
     FROM resume_scores WHERE user_id=$1 ORDER BY created_at DESC LIMIT 20`,
    [userId]
  );
  const combined = [...interviews, ...resumes].sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 20);
  res.json(combined);
});

module.exports = router;