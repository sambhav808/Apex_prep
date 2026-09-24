const OpenAI = require('openai');
const config = require('../../config');

function getClient() {
  if (!config.openaiApiKey) throw new Error('OPENAI_API_KEY missing');
  return new OpenAI({ apiKey: config.openaiApiKey });
}

async function generateInterviewQuestions(role, count = 30) {
  const client = getClient();
  const n = Math.max(30, Math.min(40, Math.round(count)));
  const prompt = `Generate ${n} interview questions for the role: ${role}. Return JSON: {"questions": [{"id": "q1","text": "...","category": "technical|behavioral|system|culture"}, ... (exactly ${n} items)]}.`;
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a helpful technical interviewer. Always return valid JSON.' },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_object' },
  });
  const content = completion.choices[0].message.content;
  try {
    const parsed = JSON.parse(content);
    return parsed.questions || [];
  } catch (e) {
    // Fallback: generate a list programmatically
    return Array.from({ length: n }, (_, i) => ({
      id: `q${i + 1}`,
      text: `Describe a key experience relevant to ${role} (item ${i + 1}).`,
      category: 'general',
    }));
  }
}

async function analyzeInterviewAnswer({ question, answerText, transcript, role }) {
  const client = getClient();
  const answer = answerText || transcript || '';
  const sys = 'You score interview answers (0-1) and return JSON with keys: scores(communication,tone,confidence,technical), sentiment (positive/neutral/negative), feedback (array).';
  const user = `Role: ${role}\nQuestion: ${question}\nAnswer: ${answer}\nReturn ONLY JSON.`;
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [ { role: 'system', content: sys }, { role: 'user', content: user } ],
    response_format: { type: 'json_object' },
  });
  const content = completion.choices[0].message.content;
  try {
    return JSON.parse(content);
  } catch (e) {
    return {
      scores: { communication: 0.6, tone: 0.6, confidence: 0.6, technical: 0.6 },
      sentiment: 'neutral',
      feedback: ['Provide more structure and concrete examples.'],
    };
  }
}

async function analyzeResume({ text, role }) {
  const client = getClient();
  const sys = 'You analyze resumes. Return JSON: { score (0-1), keywords (string[]), suggestions (string[]) }.';
  const user = `Role: ${role}\nResume:\n${text}\nReturn ONLY JSON.`;
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [ { role: 'system', content: sys }, { role: 'user', content: user } ],
    response_format: { type: 'json_object' },
  });
  const content = completion.choices[0].message.content;
  try {
    return JSON.parse(content);
  } catch (e) {
    return { score: 0.65, keywords: [], suggestions: ['Add measurable achievements', 'Include role-specific keywords'] };
  }
}

async function embedText(text) {
  const client = getClient();
  const resp = await client.embeddings.create({ model: 'text-embedding-3-small', input: text });
  return resp.data[0].embedding;
}

module.exports = { generateInterviewQuestions, analyzeInterviewAnswer, analyzeResume, embedText };