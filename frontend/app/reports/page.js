'use client'
import React, { useEffect, useState } from 'react'
import { apiFetch } from '../../lib/api'

export default function ReportsPage() {
  const [summary, setSummary] = useState(null)
  useEffect(()=>{(async()=>{
    const res = await apiFetch('/feedback/summary')
    setSummary(res)
  })()},[])

  return (
    <main className="space-y-4">
      <h2 className="text-lg font-semibold">Reports</h2>
      <pre className="bg-slate-800/40 p-4 rounded text-xs overflow-auto">{JSON.stringify(summary, null, 2)}</pre>
    </main>
  )
}
