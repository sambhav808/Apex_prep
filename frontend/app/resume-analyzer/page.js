'use client';

import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import {
  FileTextIcon,
  UploadCloudIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  SparklesIcon,
  ShieldCheckIcon,
  ClockIcon,
} from '../../components/Icons';

export default function ResumeAnalyzerPage() {
  const { addToast } = useToast();
  const [text, setText] = useState('');
  const [role, setRole] = useState('Software Engineer');
  const [result, setResult] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    // Read cached target role if chosen in onboarding
    const savedRole = localStorage.getItem('apex_target_role');
    if (savedRole) setRole(savedRole);

    // Fetch existing historical evaluations from activity/summary
    if (typeof window !== 'undefined' && localStorage.getItem('apex_token')) {
      apiFetch('/feedback/summary')
        .then((data) => {
          if (data && Array.isArray(data.resumes)) {
            setHistory(data.resumes);
          }
        })
        .catch(() => {});
    }
  }, []);

  async function analyze(body) {
    if (loading) return;
    setLoading(true);
    setResult(null);
    setError('');

    try {
      const res = await apiFetch('/resume/analyze', { method: 'POST', body });
      if (res && typeof res.overallScore === 'number') {
        setResult(res);
        // Refresh history list with latest entry
        setHistory((prev) => [
          { score: res.overallScore, created_at: new Date().toISOString() },
          ...prev,
        ]);
        addToast({
          title: 'Evaluation Complete',
          message: `Heuristic score: ${Math.round(res.overallScore)} / 100`,
          type: 'success',
        });
      } else {
        setError(res?.error || 'Failed to analyze resume. Please try again.');
      }
    } catch (e) {
      if (e.message === 'missing_token' || e.message === 'invalid_token') {
        setError('Authentication required: Please sign in or create an account to run resume evaluations.');
      } else {
        setError(e.message || 'An unexpected error occurred during resume analysis.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function analyzeText() {
    if (!text.trim()) {
      setError('Please paste your resume text before initiating analysis.');
      return;
    }
    analyze(JSON.stringify({ text, role }));
  }

  async function analyzeFile() {
    if (!file) {
      setError('Please select a valid PDF resume file to upload.');
      return;
    }
    const fd = new FormData();
    fd.append('resume', file);
    fd.append('role', role);
    analyze(fd);
  }

  return (
    <div className="space-y-8 py-4 max-w-5xl mx-auto">
      {/* Header */}
      <div className="space-y-3 border-b border-border-subtle pb-6 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-secondary px-3 py-1 text-xs font-medium text-text-secondary">
          <FileTextIcon className="w-3.5 h-3.5 text-accent-cyan" />
          <span>Keyword & Structure Optimization</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
          Resume Analyzer
        </h1>
        <p className="text-sm text-text-secondary max-w-2xl">
          Evaluate your resume content against target role competencies. Receive feedback on keyword density, high-priority revisions, and experience framing.
        </p>

        {/* Mandatory Constraint: Explicit Heuristic Disclosure */}
        <div
          className="flex items-start gap-2.5 rounded-lg border border-border-subtle bg-bg-secondary p-3 text-xs text-text-muted mt-2"
          role="note"
        >
          <ShieldCheckIcon className="w-4 h-4 text-accent-cyan flex-shrink-0 mt-0.5" />
          <span>
            <strong>AI Heuristic Analysis Disclosure:</strong> The metrics and suggestions below represent algorithmic heuristics for career preparation and coaching purposes. They are not an official guarantee of applicant tracking system (ATS) passage or interview selection.
          </span>
        </div>
      </div>

      {/* Target Role Selector & Version History Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 card-surface !py-4">
        <div className="flex-1 space-y-1">
          <label htmlFor="target-role" className="block text-xs font-semibold text-text-secondary">
            Target Role or Job Title
          </label>
          <input
            id="target-role"
            className="input-field text-sm"
            placeholder="e.g., Senior Full Stack Engineer"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2 self-end sm:self-auto pt-2 sm:pt-4">
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="btn-secondary text-xs !py-2"
              title="Toggle historical evaluations"
              aria-label="Toggle historical evaluations"
            >
              <ClockIcon className="w-3.5 h-3.5 text-accent-cyan" />
              <span>Prior Evaluations ({history.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* Historical Submissions Dropdown / Drawer */}
      {showHistory && history.length > 0 && (
        <div className="card-surface border-accent-cyan/20 bg-accent-cyan/5 space-y-3">
          <div className="flex items-center justify-between border-b border-border-subtle pb-2">
            <div className="flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-accent-cyan" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-text-primary">
                Historical Resume Evaluations
              </h2>
            </div>
            <span className="text-[11px] text-text-muted">
              {history.length} logged record{history.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {history.slice(0, 6).map((h, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-border-subtle bg-bg-surface p-3 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-accent-cyan text-sm">
                    {Math.round(Number(h.score || 0))} / 100
                  </span>
                  <span className="text-[10px] text-text-muted">
                    {new Date(h.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <p className="text-[11px] text-text-secondary truncate">
                  {idx === 0 ? 'Most Recent Analysis' : `Prior Evaluation #${history.length - idx}`}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Option A: Plain Text */}
        <div className="card-surface space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-text-primary">Paste Resume Text</h2>
            <p className="text-xs text-text-muted">Directly paste Markdown or plain text from your CV.</p>
            <textarea
              rows={8}
              className="input-field text-xs font-mono"
              placeholder="Paste text contents here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="btn-primary w-full text-xs"
            onClick={analyzeText}
            disabled={loading}
          >
            {loading ? 'Evaluating Resume...' : 'Analyze Plain Text'}
          </button>
        </div>

        {/* Option B: PDF Document */}
        <div className="card-surface space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-text-primary">Upload PDF File</h2>
            <p className="text-xs text-text-muted">Upload an existing resume file (.pdf, max 5MB).</p>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-border-subtle hover:border-accent-primary/60 rounded-xl p-6 cursor-pointer bg-bg-secondary/40 transition-colors duration-150">
              <UploadCloudIcon className="w-8 h-8 text-text-muted mb-2" />
              <span className="text-xs font-semibold text-text-primary">
                {file ? file.name : 'Choose PDF resume file'}
              </span>
              <span className="text-[11px] text-text-muted mt-1">
                {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Click to browse files'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <button
            type="button"
            className="btn-secondary w-full text-xs"
            onClick={analyzeFile}
            disabled={!file || loading}
          >
            {loading ? 'Processing File...' : 'Analyze Uploaded PDF'}
          </button>
        </div>
      </div>

      <div aria-live="polite">
        {loading && (
          <div className="space-y-6 pt-4 animate-pulse">
            <div className="card-surface h-28" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card-surface h-48" />
              <div className="card-surface h-48" />
            </div>
            <div className="card-surface h-56" />
          </div>
        )}

        {error && (
          <div
            className="flex items-start gap-2.5 rounded-lg border border-feedback-error/30 bg-feedback-error/10 p-3.5 text-xs text-feedback-error mt-4"
            role="alert"
          >
            <AlertCircleIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!loading && !result && !error && (
          <div className="card-surface text-center py-12 space-y-3 border-dashed mt-4">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-bg-secondary text-text-muted">
              <SparklesIcon className="w-5 h-5 text-accent-cyan" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-text-primary">No evaluation active</h3>
              <p className="text-xs text-text-secondary max-w-sm mx-auto">
                Paste your resume text or upload a PDF above to run heuristic scoring against <strong>{role}</strong>.
              </p>
            </div>
          </div>
        )}

        {/* Analysis Results */}
        {!loading && result && (
          <div className="space-y-6 pt-4">
          {/* Top Score Banner */}
          <div className="card-surface flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent-cyan">
                Evaluation Metric
              </span>
              <h2 className="text-xl font-bold text-text-primary">Heuristic Alignment Score</h2>
              <p className="text-xs text-text-muted">
                Calculated on role keywords, structural clarity, and quantified outcome indicators.
              </p>
            </div>

            <div className="flex items-baseline gap-1 text-center sm:text-right">
              <span className="text-5xl font-extrabold text-accent-primary">
                {result.overallScore}
              </span>
              <span className="text-sm font-semibold text-text-muted">/ 100</span>
            </div>
          </div>

          {/* Key Strengths & Priority Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="card-surface space-y-3">
              <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 text-feedback-success" />
                Demonstrated Strengths
              </h3>

              <ul className="space-y-2.5">
                {(result.keyStrengths || []).map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-text-secondary">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-feedback-success/10 text-feedback-success flex-shrink-0 text-[10px] mt-0.5">
                      ✓
                    </span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Keyword Alignment */}
            <div className="card-surface space-y-3">
              <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                <SparklesIcon className="w-4 h-4 text-accent-cyan" />
                Keyword Coverage
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-text-muted block mb-1.5">Identified in Resume:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.keywordAnalysis?.topKeywords || []).map((k, i) => (
                      <span
                        key={i}
                        className="rounded-md border border-border-subtle bg-bg-secondary px-2 py-0.5 text-[11px] font-medium text-text-secondary"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-text-muted block mb-1.5">Recommended Additions:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.keywordAnalysis?.suggestedKeywords || []).map((k, i) => (
                      <span
                        key={i}
                        className="rounded-md border border-accent-cyan/30 bg-accent-cyan/10 px-2 py-0.5 text-[11px] font-medium text-accent-cyan"
                      >
                        + {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Prioritized Recommendations */}
          <div className="card-surface space-y-4">
            <h3 className="text-sm font-semibold text-text-primary">
              Prioritized Revisions
            </h3>

            <div className="space-y-3">
              {(result.recommendations || []).map((rec, i) => {
                const priority = (rec.priority || 'Medium').toLowerCase();
                const badgeColor =
                  priority === 'high'
                    ? 'border-feedback-error/30 bg-feedback-error/10 text-feedback-error'
                    : priority === 'low'
                    ? 'border-feedback-info/30 bg-feedback-info/10 text-feedback-info'
                    : 'border-feedback-warning/30 bg-feedback-warning/10 text-feedback-warning';

                return (
                  <div
                    key={i}
                    className="rounded-lg border border-border-subtle bg-bg-secondary/60 p-3.5 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-text-primary">{rec.recommendation}</span>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase border ${badgeColor}`}>
                        {rec.priority || 'Medium'}
                      </span>
                    </div>
                    <p className="text-text-secondary leading-relaxed">{rec.reason}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
