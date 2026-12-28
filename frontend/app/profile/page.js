'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { apiFetch, requireAuth, setUser } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import {
  UserIcon,
  CheckCircleIcon,
  AlertCircleIcon,
} from '../../components/Icons';

export default function ProfilePage() {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    bio: '',
    headline: '',
    location: '',
    avatar_url: '',
  });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = requireAuth();
    if (!token) return;

    apiFetch('/profile')
      .then((me) => {
        if (me && !me.error) {
          setForm({
            name: me.name || '',
            bio: me.bio || '',
            headline: me.headline || '',
            location: me.location || '',
            avatar_url: me.avatar_url || '',
          });
          setUser(me);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setStatus('');

    try {
      const res = await apiFetch('/profile', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });

      if (res && !res.error) {
        setUser(res);
        setStatus('Profile saved successfully.');
        addToast({
          title: 'Profile Updated',
          message: 'Your coaching identity and summary have been saved.',
          type: 'success',
        });
      } else {
        const msg = res?.error || 'Failed to update profile.';
        setStatus(msg);
        addToast({ title: 'Update Failed', message: msg, type: 'error' });
      }
    } catch (err) {
      const msg = err.message || 'Error updating profile.';
      setStatus(msg);
      addToast({ title: 'Update Failed', message: msg, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  function setField(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-accent-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary">User Profile</h1>
          </div>
          <p className="text-sm text-text-secondary">
            Manage your personal coaching identity and profile summary.
          </p>
        </div>

        <Link href="/dashboard" className="btn-secondary text-xs">
          Return to Dashboard
        </Link>
      </div>

      <div className="card-surface">
        <form onSubmit={save} className="space-y-5">
          {/* Avatar Preview & URL */}
          <div className="flex items-center gap-4 border-b border-border-subtle pb-4">
            <div className="relative w-14 h-14 rounded-full overflow-hidden bg-bg-secondary border border-border-subtle flex-shrink-0">
              <Image
                src={form.avatar_url || '/favicon.ico'}
                alt="Avatar Preview"
                width={56}
                height={56}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 space-y-1">
              <label htmlFor="avatar-url" className="block text-xs font-semibold text-text-secondary">
                Avatar Image URL
              </label>
              <input
                id="avatar-url"
                type="url"
                className="input-field text-xs"
                placeholder="https://example.com/avatar.png"
                value={form.avatar_url}
                onChange={(e) => setField('avatar_url', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-xs font-semibold text-text-secondary">
                Full Name
              </label>
              <input
                id="profile-name"
                className="input-field text-sm"
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-location" className="block text-xs font-semibold text-text-secondary">
                Location
              </label>
              <input
                id="profile-location"
                className="input-field text-sm"
                placeholder="e.g., San Francisco, CA / Remote"
                value={form.location}
                onChange={(e) => setField('location', e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-headline" className="block text-xs font-semibold text-text-secondary">
              Professional Headline
            </label>
            <input
              id="profile-headline"
              className="input-field text-sm"
              placeholder="e.g., Senior Systems Architect & Distributed Services Lead"
              value={form.headline}
              onChange={(e) => setField('headline', e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-bio" className="block text-xs font-semibold text-text-secondary">
              Bio & Experience Overview
            </label>
            <textarea
              id="profile-bio"
              rows={4}
              className="input-field text-xs"
              placeholder="Brief summary of your technical specializations, accomplishments, and career targets..."
              value={form.bio}
              onChange={(e) => setField('bio', e.target.value)}
            />
          </div>

          {status && (
            <div
              className={`flex items-center gap-2 rounded-lg p-3 text-xs ${
                status.includes('successfully')
                  ? 'border border-feedback-success/30 bg-feedback-success/10 text-feedback-success'
                  : 'border border-feedback-error/30 bg-feedback-error/10 text-feedback-error'
              }`}
              role="status"
            >
              {status.includes('successfully') ? (
                <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
              ) : (
                <AlertCircleIcon className="w-4 h-4 flex-shrink-0" />
              )}
              <span>{status}</span>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="btn-primary text-xs px-5"
              disabled={saving}
            >
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
