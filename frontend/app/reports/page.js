'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, requireAuth } from '../../lib/api';
import { FileTextIcon } from '../../components/Icons';

export default function ReportsPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = requireAuth();
    if (!token) return;

    apiFetch('/feedback/summary')
      .then((res) => setSummary(res))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileTextIcon className="w-5 h-5 text-accent-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">Diagnostic Reports</h1>
          </div>
          <p className="text-sm text-text-secondary">
            Structured session metrics and feedback payload summary.
          </p>
        </div>

        <Link href="/dashboard" className="btn-secondary text-xs">
          Return to Dashboard
        </Link>
      </div>

      <div className="card-surface space-y-3">
        <h2 className="text-sm font-semibold text-text-primary">Raw Performance Payload</h2>
        {loading ? (
          <div className="py-8 text-center text-xs text-text-muted">Loading reports...</div>
        ) : (
          <pre className="rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs font-mono text-text-secondary overflow-auto max-h-[400px]">
            {JSON.stringify(summary, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
