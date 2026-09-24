import './globals.css';
import UserMenu from '../components/UserMenu';
import { UserProvider } from '../context/UserContext';

export const metadata = {
  title: "Apex Prep - AI-Powered Career Coaching",
  description: "Master interviews, optimize resumes, and discover your dream job with AI-powered coaching.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head />
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <UserProvider>
          <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-slate-900/75">
            <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
              <a href="/" className="group inline-flex items-center gap-2 text-xl font-bold">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-gradient-to-r from-indigo-400 to-purple-400 group-hover:from-indigo-300 group-hover:to-purple-300 transition-all" />
                <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Apex Prep</span>
              </a>
              <div className="flex items-center gap-2">
                <a className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all" href="/mock-interview">Interview</a>
                <a className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all" href="/resume-analyzer">Resume</a>
                <a className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all" href="/jobs">Jobs</a>
                <a className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all" href="/dashboard">Dashboard</a>
                <UserMenu />
              </div>
            </nav>
          </header>
          <main className="min-h-[calc(100vh-200px)]">
            {children}
          </main>
        </UserProvider>
      </body>
    </html>
  );
}
