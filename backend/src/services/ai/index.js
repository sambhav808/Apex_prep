const config = require('../../config');
const openai = require('./openai');
const gemini = require('./gemini');

module.exports = {
  async generateInterviewQuestions(role, count = 20) {
    return gemini.generateInterviewQuestions(role, count);
  },
  async analyzeInterviewAnswer(payload) {
    return gemini.analyzeInterviewAnswer(payload);
  },
  async analyzeResume(payload) {
    return gemini.analyzeResume(payload);
  },
  async embedText(text) {
    return gemini.embedText(text);
  },
};
