function aggregateInterviewScores(scores) {
  // Expected: { communication, tone, confidence, technical } in [0,1]
  const keys = ['communication', 'tone', 'confidence', 'technical'];
  const vals = keys.map(k => Number(scores?.[k] ?? 0));
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return Number(avg.toFixed(3));
}

module.exports = { aggregateInterviewScores };