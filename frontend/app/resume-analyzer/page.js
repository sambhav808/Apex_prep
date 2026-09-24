'use client'
import React, { useState } from 'react'
import { apiFetch } from '../../lib/api'

export default function ResumeAnalyzerPage() {
  const [text, setText] = useState('')
  const [role, setRole] = useState('software engineer')
  const [result, setResult] = useState(null)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function analyze(body) {
    if (loading) return; // Prevent concurrent requests
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const res = await apiFetch('/resume/analyze', { method: 'POST', body })
      if (res && res.overallScore) {
        setResult(res)
      } else {
        setError(res.error || 'Failed to analyze resume. Please try again.')
      }
    } catch (e) {
      setError(e.message || 'An unexpected error occurred.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function analyzeText() {
    analyze(JSON.stringify({ text, role }))
  }

  async function analyzeFile() {
    if (!file) return
    const fd = new FormData()
    fd.append('resume', file)
    fd.append('role', role)
    analyze(fd)
  }

  return (
    <main className="space-y-6 p-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Resume Analyzer</h1>
        <p className="text-slate-400">Get instant AI-powered feedback on your resume.</p>
      </div>
      <div className="mx-auto max-w-4xl rounded-lg bg-slate-800/40 p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Target Role</label>
          <input className="p-2 rounded bg-slate-900 w-full" placeholder="e.g., Software Engineer" value={role} onChange={e=>setRole(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="block text-sm font-medium">Paste Resume Text</label>
            <textarea className="w-full p-2 rounded bg-slate-900 h-48" placeholder="Paste your resume text here..." value={text} onChange={e=>setText(e.target.value)} />
            <button className="bg-indigo-600 px-4 py-2 rounded hover:bg-indigo-700 w-full" onClick={analyzeText} disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze Text'}
            </button>
          </div>
          <div className="space-y-3">
            <label className="block text-sm font-medium">Or Upload a PDF</label>
            <input type="file" accept="application/pdf" onChange={e=>setFile(e.target.files?.[0]||null)} className="block file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-slate-700 file:text-slate-300 hover:file:bg-slate-600" />
            <button className="bg-indigo-600 px-4 py-2 rounded hover:bg-indigo-700 w-full" onClick={analyzeFile} disabled={!file || loading}>
              {loading ? 'Analyzing...' : 'Analyze PDF'}
            </button>
          </div>
        </div>
      </div>

      {loading && <div className="text-center">Analyzing...</div>}
      
      {error && <div className="mx-auto max-w-4xl p-4 rounded bg-red-900/50 text-red-300 text-center">{error}</div>}

      {result && (
        <div className="mx-auto max-w-4xl space-y-6">
          <OverallScore score={result.overallScore} />
          <KeyStrengths strengths={result.keyStrengths} />
          <Recommendations recommendations={result.recommendations} />
          <KeywordAnalysis keywords={result.keywordAnalysis} />
        </div>
      )}
    </main>
  )
}

function OverallScore({ score }) {
  const color = score > 80 ? 'text-green-400' : score > 60 ? 'text-yellow-400' : 'text-red-400';
  return (
    <div className="rounded-lg bg-slate-800/40 p-6">
      <h2 className="text-xl font-semibold mb-2">Overall Score</h2>
      <div className={`text-6xl font-bold ${color}`}>{score} <span className="text-2xl">/ 100</span></div>
    </div>
  )
}

function KeyStrengths({ strengths }) {
  return (
    <div className="rounded-lg bg-slate-800/40 p-6">
      <h2 className="text-xl font-semibold mb-4">Key Strengths</h2>
      <ul className="space-y-3">
        {strengths.map((s,i) => (
          <li key={i} className="flex items-start">
            <span className="text-green-400 mr-3">✅</span>
            <span>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Recommendations({ recommendations }) {
  const priorityColor = {
    High: 'border-red-500/50',
    Medium: 'border-yellow-500/50',
    Low: 'border-blue-500/50',
  }
  return (
    <div className="rounded-lg bg-slate-800/40 p-6">
      <h2 className="text-xl font-semibold mb-4">Actionable Recommendations</h2>
      <div className="space-y-4">
        {recommendations.map((r, i) => (
          <div key={i} className={`p-4 rounded border-l-4 ${priorityColor[r.priority]}`}>
            <h3 className="font-semibold">{r.recommendation}</h3>
            <p className="text-sm text-slate-400">{r.reason}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function KeywordAnalysis({ keywords }) {
  return (
    <div className="rounded-lg bg-slate-800/40 p-6">
      <h2 className="text-xl font-semibold mb-4">Keyword Analysis</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold mb-2">Top Keywords Found</h3>
          <div className="flex flex-wrap gap-2">
            {keywords.topKeywords.map(k => <span key={k} className="bg-slate-700 text-xs px-2 py-1 rounded">{k}</span>)}
          </div>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Suggested Keywords to Add</h3>
          <div className="flex flex-wrap gap-2">
            {keywords.suggestedKeywords.map(k => <span key={k} className="bg-blue-900/50 text-blue-300 text-xs px-2 py-1 rounded">{k}</span>)}
          </div>
        </div>
      </div>
    </div>
  )
}
