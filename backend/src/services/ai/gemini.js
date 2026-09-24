const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../../config');

function getClient() {
  if (!config.geminiApiKey) throw new Error('GEMINI_API_KEY missing');
  return new GoogleGenerativeAI(config.geminiApiKey, { apiVersion: 'v1beta' });
}

function parseJsonFromMarkdown(markdown) {
  const match = markdown.match(/```json\n([\s\S]*?)\n```/);
  if (match) {
    return JSON.parse(match[1]);
  }
  return JSON.parse(markdown);
}

async function generateInterviewQuestions(role, count = 20) {
  console.log('Generating MOCK interview questions for role:', role);
  const questions = [
    { id: 'q1', text: 'Tell me about yourself.', category: 'behavioral' },
    { id: 'q2', text: 'What are your biggest strengths and weaknesses?', category: 'behavioral' },
    { id: 'q3', text: 'Where do you see yourself in 5 years?', category: 'behavioral' },
    { id: 'q4', text: 'Describe a challenging situation you’ve faced at work and how you handled it.', category: 'behavioral' },
    { id: 'q5', text: 'What do you know about our company?', category: 'behavioral' },
    { id: 'q6', text: 'Why do you want to work for us?', category: 'behavioral' },
    { id: 'q7', text: 'What are your salary expectations?', category: 'behavioral' },
    { id: 'q8', text: 'What is the difference between a process and a thread?', category: 'technical' },
    { id: 'q9', text: 'Explain the concept of object-oriented programming.', category: 'technical' },
    { id: 'q10', text: 'What is a RESTful API?', category: 'technical' },
    { id: 'q11', text: 'What is your experience with Agile development methodologies?', category: 'technical' },
    { id: 'q12', text: 'What is your preferred programming language and why?', category: 'technical' },
    { id: 'q13', text: 'How do you handle version control?', category: 'technical' },
    { id: 'q14', text: 'What is a database index and why is it important?', category: 'technical' },
    { id: 'q15', text: 'What is the most interesting project you have worked on?', category: 'behavioral' },
    { id: 'q16', text: 'How do you stay up-to-date with new technologies?', category: 'behavioral' },
    { id: 'q17', text: 'Tell me about a time you had to learn something new quickly.', category: 'behavioral' },
    { id: 'q18', text: 'What is your ideal work environment?', category: 'behavioral' },
    { id: 'q19', text: 'Do you have any questions for us?', category: 'behavioral' },
    { id: 'q20', text: 'What is a closure in JavaScript?', category: 'technical' },
  ];
  return Promise.resolve(questions);
}

async function analyzeInterviewAnswer({ question, answerText, transcript, role }) {
  console.log('Returning MOCK interview answer analysis.');

  const mockAnalyses = [
    {
      scores: { communication: 0.8, tone: 0.9, confidence: 0.85, technical: 0.7 },
      sentiment: 'positive',
      feedback: [
        'Excellent communication! Your answer was clear, concise, and well-structured.',
        'You maintained a professional and enthusiastic tone throughout your response.',
        'You appeared confident and knowledgeable about the topic.',
        'For technical questions, try to provide more in-depth examples.',
      ],
    },
    {
      scores: { communication: 0.6, tone: 0.7, confidence: 0.65, technical: 0.8 },
      sentiment: 'neutral',
      feedback: [
        'Your answer was good, but could be improved by providing more structure.',
        'Try to sound more enthusiastic and engaged.',
        'You seemed a bit hesitant at times. Practice will help build your confidence.',
        'Your technical knowledge is strong. Great job!',
      ],
    },
    {
      scores: { communication: 0.9, tone: 0.8, confidence: 0.9, technical: 0.9 },
      sentiment: 'positive',
      feedback: [
        'A very strong answer. You did a great job of explaining a complex topic clearly.',
        'Your tone was perfect - professional, friendly, and confident.',
        'You are clearly an expert in this area.',
        'To make your answer even better, you could add a real-world example.',
      ],
    },
    {
      scores: { communication: 0.5, tone: 0.6, confidence: 0.5, technical: 0.6 },
      sentiment: 'negative',
      feedback: [
        'Your answer was a bit unfocused. Try to structure your thoughts before you speak.',
        'Your tone was a bit flat. Show more energy and enthusiasm.',
        'You seemed unsure of your answer. It is okay to say "I don\'t know" and explain how you would find the answer.',
        'Your technical explanation was a bit superficial. Try to go deeper into the topic.',
      ],
    },
  ];

  // Simple hash function to select a mock analysis based on the question
  const hash = question.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const index = hash % mockAnalyses.length;
  const mockAnalysis = mockAnalyses[index];

  return Promise.resolve(mockAnalysis);
}

async function analyzeResume({ text, role }) {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });
  const prompt = `
    You are an expert resume reviewer for technical roles. Analyze the following resume for the role of **${role}**.
    Provide a detailed, professional analysis in JSON format. The JSON object should have the following structure:
    {
      "overallScore": <A score from 0 to 100>,
      "keyStrengths": [<An array of 3-4 strings, each highlighting a key strength of the resume>],
      "recommendations": [
        {
          "priority": <"High", "Medium", or "Low">,
          "recommendation": "<A short, actionable recommendation>",
          "reason": "<A detailed explanation of why this recommendation is important>"
        }
      ],
      "keywordAnalysis": {
        "topKeywords": [<An array of the most relevant keywords found in the resume>],
        "suggestedKeywords": [<An array of relevant keywords that are missing and should be added>]
      }
    }

    Resume Text:
    ${text}
  `;
  const result = await model.generateContent(prompt);
  const out = result.response.text();
  try {
    return parseJsonFromMarkdown(out);
  } catch (e) {
    // If parsing fails, return a structured error.
    return { error: `Failed to parse AI response: ${e.message}`, overallScore: 0, keyStrengths: [], recommendations: [], keywordAnalysis: { topKeywords: [], suggestedKeywords: [] } };
  }
}

async function embedText(text) {
  // Gemini currently provides embeddings via embedding-001
  const genAI = getClient();
  const model = genAI.getGenerativeModel({ model: 'embedding-001' });
  const result = await model.embedContent(text);
  return result.embedding.values;
}


module.exports = { generateInterviewQuestions, analyzeInterviewAnswer, analyzeResume, embedText };