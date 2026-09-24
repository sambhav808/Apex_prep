'use client';

import { useEffect, useState } from 'react';
import { apiFetch, requireAuth } from '../../lib/api';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = requireAuth();
    if (!token) return;
    apiFetch('/feedback/summary')
      .then((data) => setSummary(data))
      .catch((e) => setError(e?.message || 'Failed to load'));
  }, []);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {error && <p className="text-rose-400">{error}</p>}
      {!summary && !error && <p className="text-slate-400">Loading…</p>}
      {summary && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Kpi title="Avg Interview" value={(summary.metrics?.avgInterview ?? 0).toFixed(2)} />
          <Kpi title="Avg Resume" value={(summary.metrics?.avgResume ?? 0).toFixed(2)} />
          <Kpi title="Sessions" value={summary.metrics?.interviewCount ?? 0} />
          <div className="card sm:col-span-2 lg:col-span-3">
            <h3 className="font-medium">Tips</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">
              {summary.tips?.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function Kpi({ title, value }) {
  return (
    <div className="card">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-indigo-200">{value}</p>
    </div>
  );
}