'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { apiFetch, requireAuth } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import {
  TrendingUpIcon,
  FileTextIcon,
  MicIcon,
  ArrowRightIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  SparklesIcon,
  ClockIcon,
} from '../../components/Icons';

const DAILY_CHALLENGES = {
  'Software Engineer': [
    'Describe a time you diagnosed and resolved a subtle performance bottleneck in production. What metrics guided you?',
    'How do you design an idempotent REST API for payments or critical state transitions?',
    'Tell me about a technical disagreement with a teammate. How did you reach consensus?',
    'Explain how you would debug a memory leak in a long-running Node.js or JVM service.',
    'Describe a system you refactored to reduce technical debt without halting feature delivery.',
  ],
  'Frontend Engineer': [
    'How do you diagnose and fix unnecessary re-renders in a complex React application?',
    'Describe how you ensure keyboard accessibility and screen-reader support in custom interactive widgets.',
    'Explain the trade-offs between server-side rendering, static generation, and client-side hydration.',
    'Tell me about a time you improved Core Web Vitals (LCP, INP, CLS) on a production web app.',
    'How do you structure client-side state and caching for optimistic UI updates?',
  ],
  'Backend Engineer': [
    'How do you design a rate limiter that scales across multiple application instances?',
    'Describe a database indexing or query optimization you implemented that dramatically improved latency.',
    'Explain how you handle distributed failures, retries, and dead-letter queues in event-driven systems.',
    'Tell me about a schema migration you ran on a large live table with zero downtime.',
    'How do you balance consistency and availability when designing a multi-region service?',
  ],
  'Product Manager': [
    'Tell me about a time you had to deprioritize a popular stakeholder request. How did you communicate the decision?',
    'How do you define and validate success metrics for a newly launched feature in its first 30 days?',
    'Describe a product bet that failed. What did you learn and how did it change your process?',
    'Walk me through how you would prioritize an engineering roadmap with competing growth and reliability goals.',
    'How do you gather qualitative user insights without introducing confirmation bias?',
  ],
};

function getDailyChallenge(role) {
  const pool = DAILY_CHALLENGES[role] || DAILY_CHALLENGES['Software Engineer'];
  const now = new Date();
  const dayKey = `${now.getUTCFullYear()}-${now.getUTCMonth() + 1}-${now.getUTCDate()}`;
  const hash = dayKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return {
    prompt: pool[hash % pool.length],
    dateLabel: now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
  };
}

export default function DashboardPage() {
  const { addToast } = useToast();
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
    addToast({
      title: 'Setup Dismissed',
      message: 'You can always update your target role from the Interview Studio.',
      type: 'info',
    });
  };

  const handleRoleSave = (role) => {
    setTargetRole(role);
    localStorage.setItem('apex_target_role', role);
    addToast({
      title: 'Target Role Updated',
      message: `Calibrated practice focus to ${role}.`,
      type: 'success',
    });
  };

  const dailyChallenge = useMemo(() => getDailyChallenge(targetRole), [targetRole]);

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

          {/* Daily Practice Challenge */}
          <div className="card-surface border-accent-cyan/25 bg-accent-cyan/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent-cyan">
                  <ClockIcon className="w-3 h-3" />
                  Daily Practice Challenge • {dailyChallenge.dateLabel}
                </span>
                <span className="text-xs text-text-muted">Focus: {targetRole}</span>
              </div>
              <p className="text-sm sm:text-base font-medium text-text-primary leading-relaxed">
                “{dailyChallenge.prompt}”
              </p>
            </div>

            <div className="flex-shrink-0">
              <Link
                href={`/mock-interview?role=${encodeURIComponent(targetRole)}&prompt=${encodeURIComponent(dailyChallenge.prompt)}`}
                className="btn-primary text-xs whitespace-nowrap"
              >
                <MicIcon className="w-3.5 h-3.5" />
                Practice Today&apos;s Prompt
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
