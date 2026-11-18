'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, requireAuth } from '../../lib/api';
import {
  TrendingUpIcon,
  FileTextIcon,
  MicIcon,
  SparklesIcon,
  CheckCircleIcon,
  AwardIcon,
  PrinterIcon,
  AlertCircleIcon,
  ArrowRightIcon,
} from '../../components/Icons';

export default function MyProgressPage() {
  const [summary, setSummary] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = requireAuth();
    if (!token) return;

    Promise.all([
      apiFetch('/feedback/summary').catch(() => null),
      apiFetch('/feedback/badges').catch(() => []),
    ])
      .then(([sumRes, badgeRes]) => {
        if (sumRes) setSummary(sumRes);
        if (Array.isArray(badgeRes)) setBadges(badgeRes);
      })
      .catch((e) => setError(e?.message || 'Failed to load progress telemetry'))
      .finally(() => setLoading(false));
  }, []);

  const interviews = summary?.interviews || [];
  const resumes = summary?.resumes || [];
  const interviewCount = summary?.metrics?.interviewCount ?? interviews.length;
  const resumeCount = summary?.metrics?.resumeAnalyses ?? resumes.length;
  const avgInterview = summary?.metrics?.avgInterview;
  const avgResume = summary?.metrics?.avgResume;
  const tips = summary?.tips || [];

  // Sort chronological for time-series charts (oldest to newest)
  const interviewChronological = [...interviews]
    .filter((i) => i.overall_score !== null && i.overall_score !== undefined)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  const resumeChronological = [...resumes]
    .filter((r) => r.score !== null && r.score !== undefined)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-secondary px-3 py-1 text-xs font-medium text-text-secondary">
            <TrendingUpIcon className="w-3.5 h-3.5 text-accent-primary" />
            <span>Preparation Trajectory & Diagnostics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
            My Progress
          </h1>
          <p className="text-sm text-text-secondary">
            Continuous score tracking, heuristic trajectory, and milestone achievements.
          </p>
        </div>

        <div className="flex items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={handlePrint}
            className="btn-secondary text-xs !py-2 print-include"
            title="Export PDF / Print Report"
            aria-label="Export PDF or Print Report"
          >
            <PrinterIcon className="w-3.5 h-3.5 text-text-secondary" />
            <span>Export PDF</span>
          </button>
          <Link href="/dashboard" className="btn-secondary text-xs !py-2">
            Dashboard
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
        <div className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card-surface animate-pulse h-28" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-surface animate-pulse h-64" />
            <div className="card-surface animate-pulse h-64" />
          </div>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Key Milestones Snapshot */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card-surface space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Interview Mastery
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-bg-secondary border border-border-subtle">
                  <MicIcon className="w-4 h-4 text-accent-primary" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                {typeof avgInterview === 'number' && interviewCount > 0
                  ? `${Math.round(avgInterview * 100)}%`
                  : '—'}
              </p>
              <p className="text-xs text-text-muted">
                {interviewCount > 0
                  ? `Across ${interviewCount} logged practice session${interviewCount === 1 ? '' : 's'}`
                  : 'No interview sessions recorded'}
              </p>
            </div>

            <div className="card-surface space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Resume Score
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-bg-secondary border border-border-subtle">
                  <FileTextIcon className="w-4 h-4 text-accent-cyan" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                {typeof avgResume === 'number' && resumeCount > 0
                  ? `${Math.round(avgResume)} / 100`
                  : '—'}
              </p>
              <p className="text-xs text-text-muted">
                {resumeCount > 0
                  ? `Across ${resumeCount} resume evaluation${resumeCount === 1 ? '' : 's'}`
                  : 'No resume analyses completed'}
              </p>
            </div>

            <div className="card-surface space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Badges Earned
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-bg-secondary border border-border-subtle">
                  <AwardIcon className="w-4 h-4 text-feedback-warning" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                {badges.length > 0 ? badges.length : '0'}
              </p>
              <p className="text-xs text-text-muted">
                {badges.length > 0
                  ? `${badges.length} accomplishment milestone${badges.length === 1 ? '' : 's'}`
                  : 'Complete sessions to unlock badges'}
              </p>
            </div>
          </div>

          {/* Performance Curves (Zero-Dependency SVG Trend Charts) */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Interview Trajectory Chart */}
            <div className="card-surface space-y-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-semibold text-text-primary">
                    Interview Rating Trend
                  </h2>
                  <p className="text-xs text-text-muted">Score over time (0 - 100%)</p>
                </div>
                <span className="text-xs font-medium text-accent-primary">
                  {interviewChronological.length} session{interviewChronological.length === 1 ? '' : 's'}
                </span>
              </div>

              {interviewChronological.length > 1 ? (
                <div className="pt-2">
                  <SvgTrendChart
                    points={interviewChronological.map((i) => ({
                      val: Math.round(Number(i.overall_score || 0) * 100),
                      date: i.created_at,
                    }))}
                    unit="%"
                    maxVal={100}
                    colorClass="text-accent-primary"
                    strokeColor="#6366f1"
                    gradientId="interviewGrad"
                  />
                </div>
              ) : (
                <div className="py-10 text-center space-y-2">
                  <p className="text-xs text-text-muted">
                    {interviewChronological.length === 1
                      ? '1 session recorded. Complete additional sessions to plot a trend trajectory.'
                      : 'No interview sessions recorded yet.'}
                  </p>
                  <Link
                    href="/mock-interview"
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent-primary hover:underline no-print"
                  >
                    Start practice session <ArrowRightIcon className="w-3 h-3" />
                  </Link>
                </div>
              )}
            </div>

            {/* Resume Trajectory Chart */}
            <div className="card-surface space-y-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-semibold text-text-primary">
                    Resume Alignment Trend
                  </h2>
                  <p className="text-xs text-text-muted">Score over time (0 - 100 pts)</p>
                </div>
                <span className="text-xs font-medium text-accent-cyan">
                  {resumeChronological.length} analysis{resumeChronological.length === 1 ? '' : 'es'}
                </span>
              </div>

              {resumeChronological.length > 1 ? (
                <div className="pt-2">
                  <SvgTrendChart
                    points={resumeChronological.map((r) => ({
                      val: Math.round(Number(r.score || 0)),
                      date: r.created_at,
                    }))}
                    unit=" pts"
                    maxVal={100}
                    colorClass="text-accent-cyan"
                    strokeColor="#06b6d4"
                    gradientId="resumeGrad"
                  />
                </div>
              ) : (
                <div className="py-10 text-center space-y-2">
                  <p className="text-xs text-text-muted">
                    {resumeChronological.length === 1
                      ? '1 resume analysis recorded. Run multiple evaluations to view your trajectory.'
                      : 'No resume analyses completed yet.'}
                  </p>
                  <Link
                    href="/resume-analyzer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent-cyan hover:underline no-print"
                  >
                    Analyze new resume <ArrowRightIcon className="w-3 h-3" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Coaching Observations & Focus Areas */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card-surface lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-semibold text-text-primary">
                    Actionable Improvement Focus
                  </h2>
                  <p className="text-xs text-text-muted">
                    Continuous feedback derived from your interview and resume scoring patterns
                  </p>
                </div>
                <span className="text-xs font-mono text-text-muted">Heuristic Engine</span>
              </div>

              {tips.length > 0 ? (
                <ul className="space-y-3">
                  {tips.map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-lg border border-border-subtle bg-bg-secondary p-3.5 text-xs text-text-secondary"
                    >
                      <CheckCircleIcon className="w-4 h-4 text-accent-primary flex-shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="font-semibold text-text-primary block">
                          Recommendation #{idx + 1}
                        </span>
                        <span>{tip}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-6 text-center text-xs text-text-muted">
                  Complete your first interview or resume evaluation to generate tailored coaching recommendations.
                </div>
              )}
            </div>

            {/* Badges / Achievements Shelf */}
            <div className="card-surface space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="border-b border-border-subtle pb-3">
                  <h3 className="text-sm font-semibold text-text-primary">Milestones & Badges</h3>
                  <p className="text-xs text-text-muted">Skill development achievements</p>
                </div>

                {badges.length > 0 ? (
                  <div className="space-y-2">
                    {badges.map((b, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-secondary px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <AwardIcon className="w-4 h-4 text-feedback-warning" />
                          <span className="font-medium text-text-primary capitalize">
                            {b.badge_code.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <span className="rounded bg-accent-primary/10 border border-accent-primary/20 px-1.5 py-0.5 text-[10px] font-bold text-accent-primary">
                          Lvl {b.level || 1}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center space-y-1">
                    <AwardIcon className="w-8 h-8 text-text-muted mx-auto" />
                    <p className="text-xs text-text-muted">No badges unlocked yet.</p>
                    <p className="text-[11px] text-text-muted">
                      Maintain regular practice to earn preparation achievements.
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-border-subtle pt-3 text-center no-print">
                <Link
                  href="/activity"
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent-primary hover:underline"
                >
                  View full activity timeline <ArrowRightIcon className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Clean, lightweight, zero-dependency responsive SVG sparkline / area chart.
 */
function SvgTrendChart({ points, unit, maxVal = 100, strokeColor = '#6366f1', gradientId = 'grad' }) {
  if (!points || points.length === 0) return null;

  const width = 460;
  const height = 140;
  const padX = 28;
  const padY = 18;

  const minV = 0;
  const maxV = Math.max(maxVal, ...points.map((p) => p.val));

  const getX = (idx) => {
    if (points.length <= 1) return width / 2;
    return padX + (idx / (points.length - 1)) * (width - 2 * padX);
  };

  const getY = (val) => {
    const range = maxV - minV || 1;
    return height - padY - ((val - minV) / range) * (height - 2 * padY);
  };

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.val).toFixed(1)}`)
    .join(' ');

  const areaD = `${pathD} L ${getX(points.length - 1).toFixed(1)} ${height - padY} L ${getX(0).toFixed(1)} ${height - padY} Z`;

  const latestVal = points[points.length - 1]?.val;
  const initialVal = points[0]?.val;
  const delta = points.length > 1 ? latestVal - initialVal : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-text-primary">
            {latestVal}
            {unit}
          </span>
          <span className="text-xs text-text-muted">Latest session</span>
        </div>
        {points.length > 1 && (
          <span
            className={`text-xs font-semibold ${
              delta >= 0 ? 'text-feedback-success' : 'text-feedback-error'
            }`}
          >
            {delta >= 0 ? `+${delta}` : delta}
            {unit} overall trend
          </span>
        )}
      </div>

      <div className="w-full overflow-hidden rounded-lg border border-border-subtle bg-bg-secondary/40 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Performance trend chart over time"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Reference grid lines */}
          <line
            x1={padX}
            y1={getY(maxV)}
            x2={width - padX}
            y2={getY(maxV)}
            stroke="currentColor"
            className="text-border-subtle"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <line
            x1={padX}
            y1={getY(maxV / 2)}
            x2={width - padX}
            y2={getY(maxV / 2)}
            stroke="currentColor"
            className="text-border-subtle"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <line
            x1={padX}
            y1={height - padY}
            x2={width - padX}
            y2={height - padY}
            stroke="currentColor"
            className="text-border-subtle"
            strokeWidth="1"
          />

          {/* Fill Area */}
          <path d={areaD} fill={`url(#${gradientId})`} />

          {/* Trend Line */}
          <path
            d={pathD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={getX(idx)}
                cy={getY(p.val)}
                r={idx === points.length - 1 ? '4.5' : '3'}
                fill={strokeColor}
                stroke="var(--bg-surface)"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>
      </div>

      <div className="flex items-center justify-between text-[11px] text-text-muted px-1">
        <span>{new Date(points[0].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        <span>{new Date(points[points.length - 1].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
      </div>
    </div>
  );
}
