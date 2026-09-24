'use client'
import React, { useEffect, useState } from 'react'
import { apiFetch } from '../../lib/api'

export default function ActivityPage() {
  const [items, setItems] = useState([])
  useEffect(()=>{ (async()=>{ const data = await apiFetch('/activity'); setItems(Array.isArray(data)?data:[]) })() },[])

  return (
    <main className="max-w-3xl mx-auto space-y-4">
      <h2 className="text-lg font-semibold">Recent Activity</h2>
      <ul className="space-y-2">
        {items.map((it)=> (
          <li key={it.id} className="bg-slate-800/40 p-3 rounded text-sm flex justify-between">
            <span className="capitalize">{it.type}</span>
            <span>{it.role || ''}</span>
            <span>{(it.score||0).toFixed ? (it.score||0).toFixed(2) : it.score}</span>
            <span className="text-slate-400">{new Date(it.created_at).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
