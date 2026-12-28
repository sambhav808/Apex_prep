'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { requireAuth } from '../../lib/api';
import { MicIcon, ArrowRightIcon, SparklesIcon } from '../../components/Icons';

export default function InterviewLanding() {
  const router = useRouter();
  const [role, setRole] = useState('Software Engineer');
  const [count, setCount] = useState(30);

  const start = () => {
    if (!requireAuth()) return;
    router.push(`/interview/test?role=${encodeURIComponent(role)}&count=${count}`);
  };

  const rolePresets = [
    'Frontend Engineer',
    'Backend Engineer',
    'Full Stack Engineer',
    'Data Scientist',
    'DevOps / SRE',
    'Product Manager',
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      {/* Header */}
      <div className="space-y-2 border-b border-border-subtle pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-secondary px-3 py-1 text-xs font-medium text-text-secondary">
          <SparklesIcon className="w-3.5 h-3.5 text-accent-primary" />
          <span>Timed Question Set Simulator</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
          Role-Based Question Practice
        </h1>
        <p className="text-sm text-text-secondary">
          Configure an interactive sequence of behavioral and technical questions tailored to your desired job profile.
        </p>
      </div>

      <div className="space-y-6">
        {/* Role Selection */}
        <div className="card-surface space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="target-role" className="block text-sm font-semibold text-text-primary">
              Target Position or Specialization
            </label>
            <input
              id="target-role"
              className="input-field"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g., Senior Full Stack Engineer"
            />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-text-muted">Popular Specializations:</span>
            <div className="flex flex-wrap gap-2">
              {rolePresets.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium border transition-all duration-150 ${
                    role.toLowerCase() === r.toLowerCase()
                      ? 'border-accent-primary bg-accent-primary/10 text-accent-primary font-semibold'
                      : 'border-border-subtle bg-bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Question Count Selection */}
        <div className="card-surface space-y-3">
          <div>
            <label className="block text-sm font-semibold text-text-primary">Question Set Size</label>
            <p className="text-xs text-text-secondary">
              Select the volume of questions for this evaluation sequence (enforced between 30 and 40 items).
            </p>
          </div>

          <div className="flex items-center gap-3 pt-1">
            {[30, 35, 40].map((n) => (
              <button
                key={n}
                type="button"
                className={`flex-1 rounded-lg border py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary ${
                  count === n
                    ? 'border-accent-primary bg-accent-primary/15 text-accent-primary ring-1 ring-accent-primary'
                    : 'border-border-subtle bg-bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary'
                }`}
                onClick={() => setCount(n)}
              >
                {n} Questions
              </button>
            ))}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <Link href="/dashboard" className="btn-secondary text-xs">
            Return to Dashboard
          </Link>

          <button
            type="button"
            className="btn-primary px-6"
            onClick={start}
          >
            <MicIcon className="w-4 h-4" />
            Begin Question Set
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
