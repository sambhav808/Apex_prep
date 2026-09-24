const ai = require('../ai');
const { getPool } = require('../../db/pool');

function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, v) => sum + v * v, 0));
  const magB = Math.sqrt(b.reduce((sum, v) => sum + v * v, 0));
  if (!magA || !magB) return 0;
  return dot / (magA * magB);
}

async function recommendForUser(pool, userId, profileTextOverride) {
  // Build profile text from latest resume or aggregated interviews
  let profileText = profileTextOverride;
  if (!profileText) {
    const { rows: rRows } = await pool.query('SELECT resume_text FROM resume_scores WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1', [userId]);
    const { rows: iRows } = await pool.query('SELECT question, answer_text FROM interview_results WHERE user_id=$1 ORDER BY created_at DESC LIMIT 5', [userId]);
    profileText = (rRows[0]?.resume_text || '') + '\n' + iRows.map(r => `${r.question}\n${r.answer_text || ''}`).join('\n');
  }
  const profileEmbedding = await ai.embedText(profileText || 'software engineer');

  const { rows: jobs } = await pool.query('SELECT id, title, company, location, url, description, embedding FROM job_listings');
  const scored = jobs.map(j => {
    const emb = Array.isArray(j.embedding) ? j.embedding : (j.embedding?.values || []);
    const score = emb.length ? cosineSimilarity(profileEmbedding, emb) : 0;
    return { id: j.id, title: j.title, company: j.company, location: j.location, url: j.url, score };
  }).sort((a, b) => b.score - a.score).slice(0, 10);

  return scored;
}

module.exports = { recommendForUser };