'use client'
import React, { useEffect, useState } from 'react'
import { apiFetch } from '../../lib/api'

export default function JobsPage() {
  const [jobs, setJobs] = useState([])
  const [recs, setRecs] = useState([])
  const [profile, setProfile] = useState('')

  useEffect(()=>{(async()=>{
    const res = await apiFetch('/jobs')
    setJobs(Array.isArray(res) ? res : [])
  })()},[])

  async function recommend() {
    const res = await apiFetch('/jobs/recommendations', { method: 'POST', body: JSON.stringify({ profileText: profile || undefined })})
    setRecs(Array.isArray(res) ? res : [])
  }

  return (
    <main className="space-y-4">
      <h2 className="text-lg font-semibold">Jobs</h2>
      <div className="bg-slate-800/40 p-4 rounded">
        <div className="text-sm mb-2">Optional: Provide your profile summary to improve recommendations.</div>
        <textarea className="w-full p-2 rounded bg-slate-900 h-28" value={profile} onChange={e=>setProfile(e.target.value)} />
        <button className="bg-blue-600 px-4 py-2 rounded mt-2" onClick={recommend}>Get Recommendations</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-slate-800/40 p-4 rounded">
          <h3 className="font-medium mb-2">All Jobs</h3>
          <ul className="space-y-2 text-sm">
            {jobs.map(j => (
              <li key={j.id}>
                <a href={j.url} className="underline">{j.title}</a> — {j.company} ({j.location})
              </li>
            ))}
          </ul>
        </section>
        <section className="bg-slate-800/40 p-4 rounded">
          <h3 className="font-medium mb-2">Recommended</h3>
          <ul className="space-y-2 text-sm">
            {recs.map(r => (
              <li key={r.id}>
                <a href={r.url} className="underline">{r.title}</a> — {r.company} ({r.location}) score: {(r.score||0).toFixed(2)}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
