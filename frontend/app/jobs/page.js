'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch, requireAuth } from '../../lib/api';
import {
  BriefcaseIcon,
  MapPinIcon,
  ExternalLinkIcon,
  SparklesIcon,
  AlertCircleIcon,
} from '../../components/Icons';

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [recs, setRecs] = useState([]);
  const [profile, setProfile] = useState('');
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = requireAuth();
    if (!token) return;

    apiFetch('/jobs')
      .then((res) => setJobs(Array.isArray(res) ? res : []))
      .catch((e) => setError(e?.message || 'Failed to load job listings'))
      .finally(() => setLoading(false));
  }, []);

  async function getRecommendations() {
    setMatching(true);
    setError('');
    try {
      const res = await apiFetch('/jobs/recommendations', {
        method: 'POST',
        body: JSON.stringify({ profileText: profile.trim() || undefined }),
      });
      setRecs(Array.isArray(res) ? res : []);
    } catch (e) {
      setError(e?.message || 'Failed to generate recommendations');
    } finally {
      setMatching(false);
    }
  }

  return (
    <div className="space-y-8 py-4">
      {/* Header */}
      <div className="space-y-2 border-b border-border-subtle pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-secondary px-3 py-1 text-xs font-medium text-text-secondary">
          <BriefcaseIcon className="w-3.5 h-3.5 text-accent-primary" />
          <span>Opportunity Match Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
          Job Opportunities
        </h1>
        <p className="text-sm text-text-secondary">
          Explore positions matched against your practice competencies, technical skills, and resume keywords.
        </p>
      </div>

      {error && (
        <div
          className="flex items-start gap-2.5 rounded-lg border border-feedback-error/30 bg-feedback-error/10 p-3.5 text-xs text-feedback-error"
          role="alert"
        >
          <AlertCircleIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Profile summary input for tailored matching */}
      <div className="card-surface space-y-3">
        <div>
          <label htmlFor="profile-summary" className="block text-sm font-semibold text-text-primary">
            Target Profile Focus (Optional)
          </label>
          <p className="text-xs text-text-secondary">
            Provide specific domain expertise, target frameworks, or constraints to refine your match rankings.
          </p>
        </div>

        <textarea
          id="profile-summary"
          rows={3}
          className="input-field text-xs"
          placeholder="e.g., 5 years of React and Node.js microservices, Postgres, cloud architecture..."
          value={profile}
          onChange={(e) => setProfile(e.target.value)}
        />

        <div className="flex justify-end pt-1">
          <button
            type="button"
            className="btn-primary text-xs !py-2"
            onClick={getRecommendations}
            disabled={matching}
          >
            <SparklesIcon className="w-3.5 h-3.5" />
            {matching ? 'Calculating Matches...' : 'Generate Recommendations'}
          </button>
        </div>
      </div>

      {/* Job Grid: All Jobs & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* All Available Listings */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-2">
            <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Available Listings ({jobs.length})
            </h2>
            <span className="text-xs text-text-muted">Repository listings</span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card-surface animate-pulse h-24" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="card-surface text-center py-8 text-xs text-text-muted">
              No active job listings found in database.
            </div>
          ) : (
            <ul className="space-y-3" role="list">
              {jobs.map((j) => (
                <li key={j.id} className="card-surface space-y-2 hover:border-border-strong transition-all duration-150">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-text-primary">{j.title}</h3>
                    <a
                      href={j.url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost !p-1 text-text-muted hover:text-accent-primary"
                      title="Open job link"
                    >
                      <ExternalLinkIcon className="w-4 h-4" />
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
                    <span className="font-medium text-text-primary">{j.company}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-text-muted">
                      <MapPinIcon className="w-3 h-3" />
                      {j.location || 'Remote'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* AI Recommended Rankings */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-2">
            <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Similarity Rankings
            </h2>
            <span className="text-xs text-text-muted">Cosine embedding match</span>
          </div>

          <div aria-live="polite">
            {matching ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="card-surface animate-pulse h-24 border-accent-primary/20 bg-accent-primary/5" />
                ))}
              </div>
            ) : recs.length === 0 ? (
              <div className="card-surface text-center py-12 space-y-2">
                <p className="text-xs font-semibold text-text-primary">No recommendations generated yet</p>
                <p className="text-xs text-text-muted max-w-xs mx-auto">
                  Click <strong>Generate Recommendations</strong> above to rank positions against your background.
                </p>
              </div>
            ) : (
              <ul className="space-y-3" role="list">
                {recs.map((r) => {
                  const matchPct = Math.round((r.score || 0) * 100);

                  return (
                    <li key={r.id} className="card-surface space-y-2 border-accent-primary/20 bg-accent-primary/5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-text-primary">{r.title}</h3>
                        <span className="rounded bg-accent-primary/15 border border-accent-primary/30 px-2 py-0.5 text-[11px] font-bold text-accent-primary">
                          {matchPct}% Match
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-text-secondary pt-1">
                        <span>{r.company} ({r.location || 'Remote'})</span>
                        <a
                          href={r.url || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1 text-accent-primary hover:underline text-[11px] font-medium"
                          aria-label={`Apply for ${r.title} at ${r.company} (opens in new tab)`}
                        >
                          Apply <ExternalLinkIcon className="w-3 h-3" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
