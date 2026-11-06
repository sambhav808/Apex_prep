'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { apiFetch } from '../../lib/api';
import { useUser } from '../../context/UserContext';
import { SparklesIcon, AlertCircleIcon, CheckCircleIcon } from '../../components/Icons';

export default function LoginPage() {
  const { login } = useUser();
  const searchParams = useSearchParams();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (searchParams?.get('signup') === 'true') {
      setIsSignUp(true);
    }
  }, [searchParams]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const endpoint = isSignUp ? '/auth/signup' : '/auth/login';
      const payload = isSignUp ? { email, password, name } : { email, password };

      const res = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res?.token && res?.user) {
        login(res.token, res.user);
        setSuccess(isSignUp ? 'Account registered successfully! Redirecting...' : 'Authenticated successfully! Redirecting...');
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 800);
      } else {
        setError(res?.error || 'Authentication failed. Please verify credentials.');
      }
    } catch (err) {
      if (err.message === 'email_in_use') {
        setError('This email is already associated with an account. Please sign in instead.');
      } else if (err.message === 'invalid_credentials') {
        setError('Invalid email or password. Please double-check and try again.');
      } else {
        setError(err?.message || (isSignUp ? 'Signup failed' : 'Login failed'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-220px)] items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent-primary/10 border border-accent-primary/20 text-accent-primary mb-2">
            <SparklesIcon className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
            {isSignUp ? 'Create your Apex account' : 'Welcome back to Apex'}
          </h1>
          <p className="text-sm text-text-secondary">
            {isSignUp
              ? 'Enter your details below to begin tracking your preparation progress'
              : 'Sign in to access your interview sets, resume analyses, and history'}
          </p>
        </div>

        {/* Card */}
        <div className="card-surface space-y-6">
          <form onSubmit={onSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label htmlFor="name-input" className="block text-xs font-semibold text-text-secondary">
                  Full Name
                </label>
                <input
                  id="name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Alex Morgan"
                  autoComplete="name"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email-input" className="block text-xs font-semibold text-text-secondary">
                Email Address
              </label>
              <input
                id="email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="alex@example.com"
                autoComplete="email"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password-input" className="block text-xs font-semibold text-text-secondary">
                Password
              </label>
              <input
                id="password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                minLength={6}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
              />
              {isSignUp && (
                <p className="text-[11px] text-text-muted">Minimum 6 characters.</p>
              )}
            </div>

            {error && (
              <div
                className="flex items-start gap-2.5 rounded-lg border border-feedback-error/30 bg-feedback-error/10 p-3 text-xs text-feedback-error"
                role="alert"
              >
                <AlertCircleIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                className="flex items-start gap-2.5 rounded-lg border border-feedback-success/30 bg-feedback-success/10 p-3 text-xs text-feedback-success"
                role="status"
              >
                <CheckCircleIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5"
            >
              {loading
                ? isSignUp ? 'Creating account...' : 'Signing in...'
                : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="border-t border-border-subtle pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
                setSuccess('');
              }}
              className="text-xs font-medium text-text-secondary hover:text-accent-primary transition-colors focus-visible:ring-1 focus-visible:ring-accent-primary rounded px-1"
            >
              {isSignUp ? 'Already registered? Sign in' : 'First time here? Create an account'}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-text-muted">
          By authenticating, you agree to local data processing for practice evaluation.
        </p>
      </div>
    </div>
  );
}
