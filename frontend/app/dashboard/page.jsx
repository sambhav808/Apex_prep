'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, requireAuth } from '../../lib/api';
import {
  TrendingUpIcon,
  FileTextIcon,
  MicIcon,
  ArrowRightIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  SparklesIcon,
} from '../../components/Icons';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = requireAuth();
    if (!token) return;

    apiFetch('/feedback/summary')
      .then((data) => setSummary(data))
      .catch((e) => setError(e?.message || 'Failed to load dashboard metrics'))
      .finally(() => setLoading(false));
  }, []);

  const interviewCount = summary?.metrics?.interviewCount ?? 0;
  const resumeCount = summary?.metrics?.resumeAnalyses ?? 0;
  const avgInterviewScore = summary?.metrics?.avgInterview;
  const avgResumeScore = summary?.metrics?.avgResume;

  return (
    <div className="space-y-8 py-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
            Dashboard
          </h1>
          <p className="text-sm text-text-secondary">
            Continuous performance metrics across your mock interview sessions and resume evaluations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/mock-interview" className="btn-primary text-xs !py-2">
            <MicIcon className="w-3.5 h-3.5" />
            New Practice
          </Link>
          <Link href="/resume-analyzer" className="btn-secondary text-xs !py-2">
            <FileTextIcon className="w-3.5 h-3.5" />
            New Resume
          </Link>
        </div>
      </div>

      {error && (
        <div
          className="flex items-center gap-2.5 rounded-lg border border-feedback-error/30 bg-feedback-error/10 p-4 text-sm text-feedback-error"
          role="alert"
        >
          <AlertCircleIcon className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && !error && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-surface animate-pulse h-32 flex flex-col justify-between" />
          ))}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Key Performance Indicators (Real values or explicit Empty State, never fake numbers) */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <KpiCard
              title="Average Interview Rating"
              value={
                typeof avgInterviewScore === 'number' && interviewCount > 0
                  ? `${Math.round(avgInterviewScore * 100)}%`
                  : null
              }
              emptyMessage="No interview sessions recorded"
              icon={<TrendingUpIcon className="w-5 h-5 text-accent-primary" />}
              actionHref="/mock-interview"
              actionLabel="Practice interview"
            />

            <KpiCard
              title="Average Resume Score"
              value={
                typeof avgResumeScore === 'number' && resumeCount > 0
                  ? `${Math.round(avgResumeScore)} / 100`
                  : null
              }
              emptyMessage="No resume analyses completed"
              icon={<FileTextIcon className="w-5 h-5 text-accent-cyan" />}
              actionHref="/resume-analyzer"
              actionLabel="Analyze resume"
            />

            <KpiCard
              title="Total Activity Sessions"
              value={interviewCount + resumeCount > 0 ? (interviewCount + resumeCount) : null}
              emptyMessage="0 sessions completed"
              icon={<SparklesIcon className="w-5 h-5 text-feedback-success" />}
              actionHref="/activity"
              actionLabel="View timeline"
            />
          </div>

          {/* Actionable Recommendations & Coaching Feedback */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card-surface lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <h2 className="text-base font-semibold text-text-primary">
                  Personalized Coaching Guidance
                </h2>
                <span className="text-xs text-text-muted">Algorithmically generated</span>
              </div>

              {summary?.tips && summary.tips.length > 0 ? (
                <ul className="space-y-3">
                  {summary.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-text-secondary">
                      <CheckCircleIcon className="w-4 h-4 text-accent-primary flex-shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-6 text-center text-sm text-text-muted">
                  Complete your first interview or resume review to receive tailored coaching recommendations.
                </div>
              )}
            </div>

            <div className="card-surface space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-text-primary">Targeted Job Search</h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Use your practiced skills and resume keywords to discover matching roles tailored to your background.
                </p>
              </div>
              <Link href="/jobs" className="btn-secondary w-full text-xs justify-center">
                Explore Job Matches
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function KpiCard({ title, value, emptyMessage, icon, actionHref, actionLabel }) {
  const hasValue = value !== null && value !== undefined;

  return (
    <div className="card-surface space-y-3 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          {title}
        </span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-bg-secondary border border-border-subtle">
          {icon}
        </div>
      </div>

      <div>
        {hasValue ? (
          <p className="text-3xl font-extrabold tracking-tight text-text-primary">{value}</p>
        ) : (
          <div className="space-y-1">
            <p className="text-2xl font-bold text-text-muted">—</p>
            <p className="text-xs text-text-muted">{emptyMessage}</p>
          </div>
        )}
      </div>

      <div className="border-t border-border-subtle pt-2">
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1 text-xs font-medium text-accent-primary hover:text-accent-hover transition-colors focus-visible:ring-1 focus-visible:ring-accent-primary rounded"
        >
          {actionLabel} <ArrowRightIcon className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
