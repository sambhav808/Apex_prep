'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, requireAuth } from '../../../lib/api';

export default function InterviewTestPage() {
  const router = useRouter();
  const params = useSearchParams();
  const role = params.get('role') || 'general';
  const requested = Math.max(30, Math.min(40, Number(params.get('count') || 30)));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submittedCount, setSubmittedCount] = useState(0);

  useEffect(() => {
    if (!requireAuth()) return; // redirect handled
    setLoading(true);
    api.post(`/interview/questions?role=${encodeURIComponent(role)}&count=${requested}`)
      .then((data) => {
        setQuestions(data.questions || []);
      })
      .catch((e) => setError(e?.message || 'Failed to fetch questions'))
      .finally(() => setLoading(false));
  }, [role, requested]);

  const q = questions[idx];
  const total = questions.length;

  const submit = async () => {
    if (!q || !answer.trim()) return;
    try {
      const res = await api.post('/interview/answer', { role, question: q.text, answerText: answer.trim() });
      setSubmittedCount((c) => c + 1);
      setAnswer('');
      if (idx < total - 1) setIdx(idx + 1); else router.push('/dashboard');
    } catch (e) {
      setError(e?.message || 'Submit failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">{role} interview</h1>
        <p className="text-sm text-slate-400">{idx + 1}/{total} • submitted {submittedCount}</p>
      </div>

      {loading && <p className="text-slate-400">Loading questions…</p>}
      {error && <p className="text-rose-400">{error}</p>}

      {!loading && !error && q && (
        <div className="space-y-4">
          <div className="card">
            <p className="text-sm text-slate-400">Question {idx + 1}</p>
            <p className="mt-2 text-lg font-medium">{q.text}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Your answer</label>
            <textarea className="input min-h-[120px]" value={answer} onChange={(e)=>setAnswer(e.target.value)} placeholder="Type your answer here…" />
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" onClick={submit} disabled={!answer.trim()}>Submit answer</button>
            <button className="btn-secondary" onClick={()=> setIdx(Math.max(0, idx - 1))} disabled={idx===0}>Previous</button>
            <button className="btn-secondary" onClick={()=> setIdx(Math.min(total - 1, idx + 1))} disabled={idx>=total-1}>Skip/Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
