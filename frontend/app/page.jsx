'use client';

import React from 'react';
import Link from 'next/link';
import {
  MicIcon,
  FileTextIcon,
  BriefcaseIcon,
  SparklesIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  ArrowRightIcon,
  CheckCircleIcon,
} from '../components/Icons';

export default function HomePage() {
  return (
    <div className="space-y-20 py-6 sm:py-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface p-8 sm:p-16 transition-colors duration-150">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-secondary px-3 py-1 text-xs font-medium text-text-secondary">
            <span className="flex h-2 w-2 rounded-full bg-accent-cyan" aria-hidden="true" />
            Adaptive Interview & Career Advancement
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-text-primary leading-[1.15]">
            Master technical interviews with <span className="text-accent-primary">AI-driven</span> simulation.
          </h1>

          <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
            Practice realistic behavioral and system architecture questions, evaluate resume keyword alignment against real market roles, and track improvement over time.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/mock-interview"
              className="btn-primary text-base px-6 py-3"
            >
              Start Practice Session
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
            <Link
              href="/resume-analyzer"
              className="btn-secondary text-base px-6 py-3"
            >
              Analyze Resume
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-text-muted">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 text-feedback-success" />
              <span>Real-time speech transcription</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 text-feedback-success" />
              <span>Structured STAR evaluation</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 text-feedback-success" />
              <span>Local session history</span>
            </div>
          </div>
        </div>

        {/* Ambient subtle glow background */}
        <div
          className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-accent-primary/5 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-accent-cyan/5 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
      </section>

      {/* Core Workflow Pillars (Real product capabilities, zero fake statistics) */}
      <section className="space-y-8">
        <div className="space-y-2 text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
            Comprehensive Career Preparation Suite
          </h2>
          <p className="text-sm text-text-secondary">
            Structured tools built to simulate real hiring loops and identify actionable skill gaps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-surface space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-primary/10 text-accent-primary border border-accent-primary/20">
                <MicIcon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">Interactive Interview Studio</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Connect your microphone and webcam for an authentic interview experience. Get immediate structured feedback across communication, clarity, and technical depth.
              </p>
            </div>
            <Link
              href="/mock-interview"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary hover:text-accent-hover transition-colors"
            >
              Enter studio <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="card-surface space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20">
                <FileTextIcon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">Resume Heuristic Analysis</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Analyze your PDF or plain-text resume against target industry profiles. Receive prioritized recommendations and keyword suggestions based on role expectations.
              </p>
            </div>
            <Link
              href="/resume-analyzer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary hover:text-accent-hover transition-colors"
            >
              Analyze resume <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="card-surface space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-feedback-info/10 text-feedback-info border border-feedback-info/20">
                <BriefcaseIcon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">Profile-Based Matching</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Match your demonstrated interview competencies and resume background against active opportunities to target roles with maximum alignment.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary hover:text-accent-hover transition-colors"
            >
              Explore jobs <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="rounded-2xl border border-border-subtle bg-bg-surface p-8 sm:p-12 space-y-8">
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary">
            Engineered for Precision & Focus
          </h2>
          <p className="text-sm text-text-secondary max-w-xl">
            Designed to build practical confidence with zero distractions or synthetic metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-text-primary font-medium text-sm">
              <SparklesIcon className="w-4 h-4 text-accent-primary" />
              Role-Specific Questioning
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Target specific roles from frontend engineering to systems architecture with focused problem statements.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-text-primary font-medium text-sm">
              <TrendingUpIcon className="w-4 h-4 text-accent-primary" />
              Measurable Progress Tracking
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every completed practice session and resume score is saved to your personal activity log for continuous review.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-text-primary font-medium text-sm">
              <ShieldCheckIcon className="w-4 h-4 text-accent-primary" />
              Privacy-Conscious Architecture
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Your audio transcripts and resume evaluations are secured under your authenticated user profile.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="rounded-2xl border border-border-strong bg-gradient-to-r from-bg-surface via-bg-elevated to-bg-surface p-8 sm:p-12 text-center space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
          Ready to prepare for your next career milestone?
        </h2>
        <p className="text-sm text-text-secondary max-w-md mx-auto">
          Sign in or create your account to retain your practice history, resume scores, and interview performance logs.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/login" className="btn-primary px-6 py-2.5">
            Get Started
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
