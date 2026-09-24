const router = require('express').Router();
const auth = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db/pool');
const ai = require('../services/ai');
const assemblyai = require('../services/ai/assemblyai');
const { aggregateInterviewScores } = require('../utils/scoring');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({ dest: uploadDir });

const MIN_QUESTIONS = 20;
const MAX_QUESTIONS = 20;

// Generate dynamic, role-based interview questions
router.post('/questions', auth, async (req, res) => {
  const { role = 'general' } = req.query;
  let count = Number(req.query.count || MIN_QUESTIONS);
  if (!Number.isFinite(count)) count = MIN_QUESTIONS;
  // Enforce 20 questions
  count = Math.max(MIN_QUESTIONS, Math.min(MAX_QUESTIONS, Math.round(count)));

  let questions = await ai.generateInterviewQuestions(role, count);

  // Normalize and enforce count
  if (!Array.isArray(questions)) questions = [];
  questions = questions.map((q, i) => ({
    id: q?.id || `q${i + 1}`,
    text: String(q?.text || ''),
    category: q?.category || 'general',
  })).filter(q => q.text.trim().length > 0);

  if (questions.length > count) questions = questions.slice(0, count);
  if (questions.length < count) {
    const needed = count - questions.length;
    const fillers = Array.from({ length: needed }, (_, i) => ({
      id: `q${questions.length + i + 1}`,
      text: `Describe a relevant experience and key outcome for the ${role} role (item ${i + 1}).`,
      category: 'general',
    }));
    questions = questions.concat(fillers);
  }

  res.json({ role, count, questions });
});

// Analyze an answer (text or transcript, with optional audio)
router.post('/answer', auth, upload.single('audio'), async (req, res) => {
  const { role = 'general', question, answerText, transcript } = req.body;
  if (!question || !(answerText || transcript || req.file)) {
    return res.status(400).json({ error: 'missing_payload' });
  }

  let voiceAnalysis = null;
  if (req.file) {
    try {
      voiceAnalysis = await assemblyai.analyzeVoice(req.file.path);
    } catch (e) {
      console.error('Voice analysis failed:', e);
      // Don't fail the whole request, just log the error
    } finally {
      // Clean up the uploaded file
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Failed to delete temp audio file:', err);
      });
    }
  }

  const analysis = await ai.analyzeInterviewAnswer({ question, answerText, transcript, role });
  const overall = aggregateInterviewScores(analysis.scores);

  const id = uuidv4();
  const pool = getPool();
  await pool.query(
    `INSERT INTO interview_results (id, user_id, role, question, answer_text, transcript, scores, sentiment, overall_score, voice_analysis)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [id, req.user.id, role, question, answerText || null, transcript || null, analysis.scores, analysis.sentiment, overall, voiceAnalysis]
  );

  res.json({ id, overall, analysis, voiceAnalysis });
});

module.exports = router;
