const router = require('express').Router();
const auth = require('../middleware/auth');
const { getPool } = require('../db/pool');

// Feedback summary for dashboard
router.get('/summary', auth, async (req, res) => {
  const pool = getPool();
  const [{ rows: interviews }, { rows: resumes }] = await Promise.all([
    pool.query('SELECT overall_score, created_at FROM interview_results WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50', [req.user.id]),
    pool.query(`SELECT analysis->>'overallScore' AS score, created_at FROM resume_scores WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50`, [req.user.id]),
  ]);

  const avgInterview = interviews.length ? interviews.reduce((a, b) => a + Number(b.overall_score || 0), 0) / interviews.length : 0;
  const avgResume = resumes.length ? resumes.reduce((a, b) => a + Number(b.score || 0), 0) / resumes.length : 0;

  res.json({
    interviews,
    resumes,
    metrics: { avgInterview, avgResume, interviewCount: interviews.length, resumeAnalyses: resumes.length },
    tips: [
      avgInterview < 0.7 ? 'Practice structuring answers with STAR method.' : 'Great interview consistency—try harder questions.',
      avgResume < 70 ? 'Add role-specific keywords to your resume.' : 'Resume alignment looks solid—consider tailoring for niche roles.',
    ],
  });
});

// Gamification: simple badges
router.get('/badges', auth, async (req, res) => {
  const pool = getPool();
  const { rows } = await pool.query('SELECT badge_code, level, earned_at FROM badges WHERE user_id=$1 ORDER BY earned_at DESC', [req.user.id]);
  res.json(rows);
});

module.exports = router;