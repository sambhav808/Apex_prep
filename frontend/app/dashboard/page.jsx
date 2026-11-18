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
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [targetRole, setTargetRole] = useState('Software Engineer');

  useEffect(() => {
    const token = requireAuth();
    if (!token) return;

    // Check if user has dismissed or completed onboarding
    const isDismissed = localStorage.getItem('apex_onboarding_dismissed');
    if (!isDismissed) {
      setShowOnboarding(true);
    }

    const savedRole = localStorage.getItem('apex_target_role');
    if (savedRole) {
      setTargetRole(savedRole);
    }

    apiFetch('/feedback/summary')
      .then((data) => setSummary(data))
      .catch((e) => setError(e?.message || 'Failed to load dashboard metrics'))
      .finally(() => setLoading(false));
  }, []);

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('apex_onboarding_dismissed', 'true');
  };

  const handleRoleSave = (role) => {
    setTargetRole(role);
    localStorage.setItem('apex_target_role', role);
  };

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

      {/* Onboarding Welcome / Guided First-Step Wizard */}
      {showOnboarding && !loading && (
        <div className="card-surface border-accent-primary/30 bg-accent-primary/5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-primary/10 border border-accent-primary/20 text-accent-primary">
                <SparklesIcon className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-text-primary">
                  Welcome to Apex Prep — Quick Setup
                </h2>
                <p className="text-xs text-text-secondary">
                  Complete these 2 steps to calibrate your AI practice sessions and baseline heuristics.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={dismissOnboarding}
              className="text-xs text-text-muted hover:text-text-primary transition-colors self-start sm:self-auto"
              aria-label="Dismiss onboarding guide"
            >
              Dismiss
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* Step 1: Target Position Calibration */}
            <div className="rounded-lg border border-border-subtle bg-bg-surface p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent-primary">
                  Step 1 • Target Role Focus
                </span>
                <p className="text-xs text-text-secondary">
                  Select your primary career track for tailored technical questions and ATS keyword models:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['Software Engineer', 'Frontend Engineer', 'Backend Engineer', 'Product Manager'].map(
                    (r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleRoleSave(r)}
                        className={`rounded-md px-2 py-1 text-xs font-medium border transition-all ${
                          targetRole === r
                            ? 'border-accent-primary bg-accent-primary/15 text-accent-primary font-semibold'
                            : 'border-border-subtle bg-bg-secondary text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        {r}
                      </button>
                    )
                  )}
                </div>
              </div>
              <div className="text-[11px] text-text-muted">
                Active Focus: <strong className="text-text-primary">{targetRole}</strong>
              </div>
            </div>

            {/* Step 2: Establish Baseline */}
            <div className="rounded-lg border border-border-subtle bg-bg-surface p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-accent-cyan">
                  Step 2 • Baseline Evaluation
                </span>
                <p className="text-xs text-text-secondary">
                  Start an interactive mock interview or evaluate your current resume to record your initial score baseline.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Link
                  href="/mock-interview"
                  className="btn-primary text-xs !py-1.5 flex-1 justify-center"
                >
                  <MicIcon className="w-3.5 h-3.5" />
                  Try Interview Studio
                </Link>
                <Link
                  href="/resume-analyzer"
                  className="btn-secondary text-xs !py-1.5 flex-1 justify-center"
                >
                  <FileTextIcon className="w-3.5 h-3.5" />
                  Upload Resume
                </Link>
              </div>
            </div>
          </div>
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
