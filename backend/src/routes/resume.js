const router = require('express').Router();
const auth = require('../middleware/auth');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db/pool');
const ai = require('../services/ai');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Analyze resume: accept text or PDF file
router.post('/analyze', auth, upload.single('resume'), async (req, res) => {
  let text = req.body.text;
  const { role = 'general' } = req.body;

  if (!text && req.file) {
    try {
      const data = await pdfParse(req.file.buffer);
      text = data.text;
    } catch (e) {
      return res.status(400).json({ error: 'invalid_pdf' });
    }
  }
  if (!text) return res.status(400).json({ error: 'missing_resume_text' });

  const analysis = await ai.analyzeResume({ text, role });

  const id = uuidv4();
  const pool = getPool();
  await pool.query(
    `INSERT INTO resume_scores (id, user_id, role, resume_text, analysis)
     VALUES ($1,$2,$3,$4,$5)`,
    [id, req.user.id, role, text.slice(0, 25000), analysis]
  );

  res.json({ id, ...analysis });
});

module.exports = router;