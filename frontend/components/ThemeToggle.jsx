'use client';

import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { SunIcon, MoonIcon } from './Icons';

export default function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();

  if (!mounted) {
    return (
      <div className="w-11 h-11 rounded-lg border border-border-subtle bg-bg-surface" aria-hidden="true" />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-border-subtle bg-bg-surface text-text-secondary hover:text-text-primary hover:border-border-strong transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {theme === 'dark' ? (
        <SunIcon className="w-4 h-4 text-accent-cyan" />
      ) : (
        <MoonIcon className="w-4 h-4 text-accent-primary" />
      )}
    </button>
  );
}

