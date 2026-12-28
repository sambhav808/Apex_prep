'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useUser } from '../context/UserContext';
import { ClockIcon, LogOutIcon } from './Icons';

export default function UserMenu() {
  const { user, logout } = useUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-3.5 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
        >
          Sign in
        </Link>
        <Link
          href="/login?signup=true"
          className="btn-primary min-h-[44px] text-xs !px-3.5 !py-2"
        >
          Sign up
        </Link>
      </div>
    );
  }

  const displayName = user.name || user.email?.split('@')[0] || 'User';
  const avatarUrl = user.avatar_url?.trim() || null;
  const initials = (displayName || 'U')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/profile"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 border border-border-subtle focus-visible:ring-2 focus-visible:ring-accent-primary"
        title="View Profile"
        aria-label={`View profile for ${displayName}`}
      >
        <div className="relative w-6 h-6 rounded-full overflow-hidden bg-accent-primary/10 border border-accent-primary/20 flex-shrink-0 flex items-center justify-center">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              width={24}
              height={24}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[10px] font-bold text-accent-primary leading-none select-none" aria-hidden="true">
              {initials}
            </span>
          )}
        </div>
        <span className="max-w-[120px] truncate">{displayName}</span>
      </Link>

      <Link
        href="/activity"
        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-border-subtle bg-bg-surface text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
        title="Activity Log"
        aria-label="Activity Log"
      >
        <ClockIcon className="w-4 h-4" />
      </Link>

      <button
        type="button"
        onClick={logout}
        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-border-subtle bg-bg-surface text-text-muted hover:text-feedback-error hover:border-feedback-error/40 transition-all duration-150 focus-visible:ring-2 focus-visible:ring-feedback-error"
        title="Sign Out"
        aria-label="Sign Out"
      >
        <LogOutIcon className="w-4 h-4" />
      </button>
    </div>
  );
}
