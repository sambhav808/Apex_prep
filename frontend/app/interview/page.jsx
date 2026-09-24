'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { requireAuth } from '../../lib/api';

export default function InterviewLanding() {
  // Require auth when starting the test (not immediately)
  const router = useRouter();
  const [role, setRole] = useState('Software Engineer');
  const [count, setCount] = useState(30);

  const start = () => {
    // Simple guard: ensure auth exists before starting
    if (!requireAuth()) return;
    router.push(`/interview/test?role=${encodeURIComponent(role)}&count=${count}`);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Interview Practice</h1>
      <p className="text-slate-300">Choose a role and start a timed practice set. The test will include 30–40 questions.</p>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="card space-y-2">
          <label className="text-sm text-slate-300">Target role</label>
          <input className="input" value={role} onChange={(e)=>setRole(e.target.value)} placeholder="e.g., Data Analyst" />
          <p className="text-xs text-slate-500">Be specific for better questions. Examples: Frontend Engineer, Data Scientist, Product Manager.</p>
        </div>
        <div className="card space-y-2">
          <label className="text-sm text-slate-300">Number of questions</label>
          <div className="flex gap-3">
            {[30, 35, 40].map(n => (
              <button key={n} className={`btn-secondary ${count===n? 'ring-2 ring-indigo-400' : ''}`} onClick={()=>setCount(n)}>{n}</button>
            ))}
          </div>
          <p className="text-xs text-slate-500">The test will include between 30 and 40 questions.</p>
        </div>
      </div>

      <div className="flex gap-3">
        <button className="btn-primary" onClick={start}>Start practice</button>
        <a className="btn-secondary" href="/dashboard">Back to dashboard</a>
      </div>
    </div>
  );
}
