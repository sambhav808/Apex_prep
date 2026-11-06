'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useUser } from '../context/UserContext';
import { UserIcon, ClockIcon, LogOutIcon } from './Icons';

export default function UserMenu() {
  const { user, logout } = useUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-lg px-3.5 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
        >
          Sign in
        </Link>
        <Link
          href="/login?signup=true"
          className="btn-primary text-xs !px-3 !py-1.5"
        >
          Sign up
        </Link>
      </div>
    );
  }

  const displayName = user.name || user.email?.split('@')[0] || 'User';
  const avatarUrl = user.avatar_url || `https://www.gravatar.com/avatar/${btoa(user.email || 'user').replace(/=+$/, '')}?d=identicon`;

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/profile"
        className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 border border-border-subtle"
        title="View Profile"
      >
        <div className="relative w-5 h-5 rounded-full overflow-hidden bg-bg-elevated flex-shrink-0">
          <Image
            src={avatarUrl}
            alt=""
            width={20}
            height={20}
            className="w-full h-full object-cover"
          />
        </div>
        <span className="max-w-[120px] truncate">{displayName}</span>
      </Link>

      <Link
        href="/activity"
        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-border-subtle bg-bg-surface text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
        title="Activity Log"
        aria-label="Activity Log"
      >
        <ClockIcon className="w-4 h-4" />
      </Link>

      <button
        type="button"
        onClick={logout}
        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-border-subtle bg-bg-surface text-text-muted hover:text-feedback-error hover:border-feedback-error/40 transition-all duration-150 focus-visible:ring-2 focus-visible:ring-feedback-error"
        title="Sign Out"
        aria-label="Sign Out"
      >
        <LogOutIcon className="w-4 h-4" />
      </button>
    </div>
  );
}
