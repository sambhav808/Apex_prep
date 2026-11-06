'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, requireAuth } from '../../lib/api';
import {
  ClockIcon,
  MicIcon,
  FileTextIcon,
  ArrowRightIcon,
  SparklesIcon,
} from '../../components/Icons';

export default function ActivityPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = requireAuth();
    if (!token) return;

    apiFetch('/activity')
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ClockIcon className="w-5 h-5 text-accent-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">Recent Activity</h1>
          </div>
          <p className="text-sm text-text-secondary">
            Chronological audit of completed mock interview submissions and resume analysis sessions.
          </p>
        </div>

        <Link href="/dashboard" className="btn-secondary text-xs">
          Back to Dashboard
        </Link>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-surface animate-pulse h-16" />
          ))}
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="card-surface text-center py-12 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-bg-secondary text-text-muted">
            <SparklesIcon className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-text-primary">No activity logged yet</h2>
            <p className="text-xs text-text-secondary max-w-sm mx-auto">
              Start your first practice session or evaluate a resume to establish your preparation record.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/mock-interview" className="btn-primary text-xs">
              <MicIcon className="w-3.5 h-3.5" /> Start Practice
            </Link>
            <Link href="/resume-analyzer" className="btn-secondary text-xs">
              <FileTextIcon className="w-3.5 h-3.5" /> Analyze Resume
            </Link>
          </div>
        </div>
      )}

      {!loading && items.length > 0 && (
        <ul className="space-y-3" role="list">
          {items.map((it) => {
            const isInterview = it.type === 'interview';
            const dateFormatted = new Date(it.created_at).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            });
            const scoreDisplay =
              it.score !== null && it.score !== undefined
                ? isInterview
                  ? `${Math.round(Number(it.score) * 100)}%`
                  : `${Math.round(Number(it.score))} / 100`
                : '—';

            return (
              <li
                key={it.id}
                className="card-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4 !py-4 hover:border-border-strong transition-all duration-150"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border ${
                      isInterview
                        ? 'bg-accent-primary/10 border-accent-primary/20 text-accent-primary'
                        : 'bg-accent-cyan/10 border-accent-cyan/20 text-accent-cyan'
                    }`}
                  >
                    {isInterview ? <MicIcon className="w-5 h-5" /> : <FileTextIcon className="w-5 h-5" />}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold capitalize text-text-primary">
                        {isInterview ? 'Mock Interview' : 'Resume Review'}
                      </span>
                      {it.role && (
                        <span className="rounded bg-bg-secondary px-2 py-0.5 text-[11px] font-medium text-text-secondary border border-border-subtle">
                          {it.role}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-muted">{dateFormatted}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-border-subtle pt-2 sm:border-0 sm:pt-0">
                  <div className="text-right">
                    <span className="block text-[11px] font-medium uppercase text-text-muted">
                      Score Rating
                    </span>
                    <span className="text-sm font-bold text-text-primary">{scoreDisplay}</span>
                  </div>

                  <Link
                    href={isInterview ? '/mock-interview' : '/resume-analyzer'}
                    className="btn-ghost !px-2.5 !py-1 text-xs"
                    title={`Go to ${it.type}`}
                  >
                    <span>View</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
