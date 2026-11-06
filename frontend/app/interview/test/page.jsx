'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, requireAuth } from '../../../lib/api';
import {
  MicIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  ClockIcon,
} from '../../../components/Icons';

function InterviewTestContent() {
  const router = useRouter();
  const params = useSearchParams();
  const role = params.get('role') || 'Software Engineer';
  const requested = Math.max(30, Math.min(40, Number(params.get('count') || 30)));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedCount, setSubmittedCount] = useState(0);
  const [lastFeedback, setLastFeedback] = useState(null);

  useEffect(() => {
    if (!requireAuth()) return;
    setLoading(true);
    setError('');

    api
      .post(`/interview/questions?role=${encodeURIComponent(role)}&count=${requested}`)
      .then((data) => {
        setQuestions(data.questions || []);
      })
      .catch((e) => setError(e?.message || 'Failed to generate interview questions'))
      .finally(() => setLoading(false));
  }, [role, requested]);

  const currentQuestion = questions[idx];
  const total = questions.length;
  const progressPercent = total > 0 ? Math.round(((idx + 1) / total) * 100) : 0;

  const submit = async () => {
    if (!currentQuestion || !answer.trim() || submitting) return;
    setSubmitting(true);
    setLastFeedback(null);

    try {
      const res = await api.post('/interview/answer', {
        role,
        question: currentQuestion.text,
        answerText: answer.trim(),
      });

      setSubmittedCount((c) => c + 1);
      setAnswer('');
      setLastFeedback(res);

      if (idx < total - 1) {
        setIdx(idx + 1);
      } else {
        router.push('/dashboard');
      }
    } catch (e) {
      setError(e?.message || 'Failed to submit response');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      {/* Header bar with progress indicator */}
      <div className="space-y-3 border-b border-border-subtle pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-accent-primary">
              Live Practice Session
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-text-primary capitalize">
              {role}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <ClockIcon className="w-4 h-4 text-text-muted" />
            <span>Question {total > 0 ? idx + 1 : 0} of {total}</span>
            <span>•</span>
            <span className="text-feedback-success font-medium">{submittedCount} submitted</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-bg-secondary rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-accent-primary h-1.5 rounded-full transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin="0"
            aria-valuemax="100"
          />
        </div>
      </div>

      {loading && (
        <div className="card-surface text-center py-16 space-y-4">
          <div className="inline-flex h-10 w-10 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
          <p className="text-sm text-text-secondary">Generating structured questions for {role}...</p>
        </div>
      )}

      {error && (
        <div
          className="flex items-start gap-3 rounded-lg border border-feedback-error/30 bg-feedback-error/10 p-4 text-sm text-feedback-error"
          role="alert"
        >
          <AlertCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && currentQuestion && (
        <div className="space-y-6">
          {/* Question Card */}
          <div className="card-surface space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded bg-accent-primary/10 px-2 py-0.5 text-xs font-medium text-accent-primary border border-accent-primary/20 capitalize">
                {currentQuestion.category || 'Technical'}
              </span>
              <span className="text-xs text-text-muted">Item #{idx + 1}</span>
            </div>
            <p className="text-lg font-medium text-text-primary leading-relaxed">
              {currentQuestion.text}
            </p>
          </div>

          {/* Answer Input */}
          <div className="space-y-2">
            <label htmlFor="answer-input" className="block text-xs font-semibold text-text-secondary">
              Your Structured Answer (use STAR: Situation, Task, Action, Result)
            </label>
            <textarea
              id="answer-input"
              rows={6}
              className="input-field"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Outline your approach, technical rationale, or project situation..."
            />
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn-secondary text-xs !py-2"
                onClick={() => setIdx(Math.max(0, idx - 1))}
                disabled={idx === 0 || submitting}
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                Previous
              </button>

              <button
                type="button"
                className="btn-secondary text-xs !py-2"
                onClick={() => setIdx(Math.min(total - 1, idx + 1))}
                disabled={idx >= total - 1 || submitting}
              >
                Skip
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              className="btn-primary text-xs !py-2"
              onClick={submit}
              disabled={!answer.trim() || submitting}
            >
              {submitting ? 'Evaluating...' : idx === total - 1 ? 'Submit & Complete' : 'Submit Response'}
              <CheckCircleIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Immediate Evaluation Feedback Flash */}
          {lastFeedback && (
            <div className="rounded-xl border border-border-subtle bg-bg-surface p-4 text-xs space-y-2">
              <div className="flex items-center justify-between font-semibold text-text-primary">
                <span>Evaluation of Previous Response</span>
                <span className="text-accent-primary">
                  Score: {Math.round((lastFeedback.overall || 0) * 100)}%
                </span>
              </div>
              {lastFeedback.analysis?.feedback?.[0] && (
                <p className="text-text-secondary">{lastFeedback.analysis.feedback[0]}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function InterviewTestPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-16 text-center space-y-3">
          <div className="inline-flex h-8 w-8 animate-spin rounded-full border-2 border-accent-primary border-t-transparent" />
          <p className="text-sm text-text-muted">Loading session parameters...</p>
        </div>
      }
    >
      <InterviewTestContent />
    </Suspense>
  );
}
