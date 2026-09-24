const { AssemblyAI } = require('assemblyai');
const config = require('../../config');

function getClient() {
  if (!config.assemblyaiApiKey) throw new Error('ASSEMBLYAI_API_KEY missing');
  return new AssemblyAI({ apiKey: config.assemblyaiApiKey });
}

async function analyzeVoice(audioUrl) {
  const client = getClient();
  const transcript = await client.transcripts.transcribe({
    audio: audioUrl,
    disfluencies: true,
    sentiment_analysis: true,
  });

  if (transcript.status === 'error') {
    throw new Error(`Voice analysis failed: ${transcript.error}`);
  }

  const words = transcript.words || [];
  const durationInMinutes = (transcript.audio_duration || 0) / 60;
  const pace = durationInMinutes > 0 ? Math.round(words.length / durationInMinutes) : 0;
  const clarity = words.length > 0 ? (words.reduce((sum, word) => sum + word.confidence, 0) / words.length) * 100 : 0;
  const fillerWords = words.filter(word => word.word_type === 'filler_word').map(word => word.text);
  
  return {
    pace: Math.round(pace),
    clarity: Math.round(clarity),
    fillerWords: fillerWords,
    sentiment: transcript.sentiment_analysis_results?.map(r => ({
      text: r.text,
      sentiment: r.sentiment,
      confidence: r.confidence,
    })) || [],
  };
}

module.exports = { analyzeVoice };
