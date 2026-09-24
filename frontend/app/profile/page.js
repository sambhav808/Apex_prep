'use client'
import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import { apiFetch, getUser, setUser } from '../../lib/api'

export default function ProfilePage() {
  const [form, setForm] = useState({ name: '', bio: '', headline: '', location: '', avatar_url: '' })
  const [status, setStatus] = useState('')

  useEffect(()=>{
    (async()=>{
      const me = await apiFetch('/profile')
      if (me && !me.error) { setForm({ name: me.name||'', bio: me.bio||'', headline: me.headline||'', location: me.location||'', avatar_url: me.avatar_url||'' }); setUser(me) }
    })()
  },[])

  async function save() {
    setStatus('')
    const res = await apiFetch('/profile', { method: 'PATCH', body: JSON.stringify(form) })
    if (res && !res.error) { setUser(res); setStatus('Saved!') } else { setStatus(res?.error || 'Error') }
  }

  function setField(k, v) { setForm(prev => ({ ...prev, [k]: v })) }

  return (
    <main className="max-w-2xl mx-auto space-y-4">
      <h2 className="text-lg font-semibold">Your Profile</h2>
      <div className="bg-slate-800/40 p-4 rounded space-y-3">
        <div className="flex items-center gap-3">
          <Image src={form.avatar_url || '/favicon.ico'} className="w-12 h-12 rounded-full" alt="avatar" width={48} height={48} />
          <input className="p-2 rounded bg-slate-900 w-full" placeholder="Avatar URL" value={form.avatar_url} onChange={e=>setField('avatar_url', e.target.value)} />
        </div>
        <input className="p-2 rounded bg-slate-900 w-full" placeholder="Name" value={form.name} onChange={e=>setField('name', e.target.value)} />
        <input className="p-2 rounded bg-slate-900 w-full" placeholder="Headline" value={form.headline} onChange={e=>setField('headline', e.target.value)} />
        <input className="p-2 rounded bg-slate-900 w-full" placeholder="Location" value={form.location} onChange={e=>setField('location', e.target.value)} />
        <textarea className="p-2 rounded bg-slate-900 w-full h-28" placeholder="Bio" value={form.bio} onChange={e=>setField('bio', e.target.value)} />
        <button className="bg-blue-600 px-4 py-2 rounded" onClick={save}>Save</button>
        {status && <span className="text-sm text-slate-300 ml-2">{status}</span>}
      </div>
    </main>
  )
}
