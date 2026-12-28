import './globals.css';
import Link from 'next/link';
import UserMenu from '../components/UserMenu';
import ThemeToggle from '../components/ThemeToggle';
import { UserProvider } from '../context/UserContext';
import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { SparklesIcon } from '../components/Icons';

export const metadata = {
  title: 'Apex Prep - AI-Powered Career Coaching & Interview Mastery',
  description: 'Practice role-specific mock interviews, evaluate resumes against market heuristics, and discover matched job opportunities.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark font-sans" data-theme="dark" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="min-h-screen bg-bg-primary text-text-primary antialiased font-sans flex flex-col">
        <ThemeProvider>
          <UserProvider>
            <ToastProvider>
            {/* Accessibility: Skip to main content link for screen-readers and keyboard users */}
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent-primary focus:text-white focus:px-4 focus:py-2 focus:shadow-md"
            >
              Skip to content
            </a>

            <header className="sticky top-0 z-40 border-b border-border-subtle bg-bg-surface/90 backdrop-blur-md transition-colors duration-150">
              <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
                {/* Brand Logo */}
                <Link
                  href="/"
                  className="group inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-text-primary focus-visible:ring-2 focus-visible:ring-accent-primary rounded-lg p-1"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-primary/10 border border-accent-primary/30 text-accent-primary group-hover:scale-105 transition-transform duration-150">
                    <SparklesIcon className="w-4 h-4 text-accent-primary" />
                  </span>
                  <span>
                    Apex <span className="text-accent-primary">Prep</span>
                  </span>
                </Link>

                {/* Primary Navigation */}
                <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
                  <Link
                    href="/mock-interview"
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
                  >
                    Interview Studio
                  </Link>
                  <Link
                    href="/interview"
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
                  >
                    Question Sets
                  </Link>
                  <Link
                    href="/resume-analyzer"
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
                  >
                    Resume Analyzer
                  </Link>
                  <Link
                    href="/jobs"
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
                  >
                    Job Match
                  </Link>
                  <Link
                    href="/dashboard"
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/reports"
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary transition-all duration-150 focus-visible:ring-2 focus-visible:ring-accent-primary"
                  >
                    Progress
                  </Link>
                </nav>

                {/* Header Actions: Theme Switcher & User Menu */}
                <div className="flex items-center gap-3">
                  <ThemeToggle />
                  <div className="h-5 w-px bg-border-subtle" aria-hidden="true" />
                  <UserMenu />
                </div>
              </div>

              {/* Mobile Navigation bar */}
              <div className="md:hidden flex items-center justify-around border-t border-border-subtle bg-bg-surface px-2 py-2 text-xs">
                <Link href="/mock-interview" className="px-2 py-1 text-text-secondary hover:text-text-primary">
                  Interview
                </Link>
                <Link href="/resume-analyzer" className="px-2 py-1 text-text-secondary hover:text-text-primary">
                  Resume
                </Link>
                <Link href="/jobs" className="px-2 py-1 text-text-secondary hover:text-text-primary">
                  Jobs
                </Link>
                <Link href="/dashboard" className="px-2 py-1 text-text-secondary hover:text-text-primary">
                  Dashboard
                </Link>
                <Link href="/reports" className="px-2 py-1 text-text-secondary hover:text-text-primary">
                  Progress
                </Link>
              </div>
            </header>

            <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
              {children}
            </main>

            <footer className="border-t border-border-subtle bg-bg-surface mt-auto py-8">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
                <p>© {new Date().getFullYear()} Apex Prep. AI career coaching & interview preparation platform.</p>
                <p className="flex items-center gap-1">
                  <span>Resume and interview evaluations represent algorithmic heuristics.</span>
                </p>
              </div>
            </footer>
            </ToastProvider>
          </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
