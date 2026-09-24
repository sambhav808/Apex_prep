'use client'
import React from 'react'
import Image from 'next/image'
import { useUser } from '../context/UserContext'

export default function UserMenu() {
  const { user, logout } = useUser();

  if (!user) {
    return (
      <div className="space-x-4 text-sm">
        <a href="/login" className="hover:underline">Login</a>
      </div>
    );
  }

  const name = user.name || user.email;
  const avatar = user.avatar_url || `https://www.gravatar.com/avatar/${btoa(user.email).replace(/=+$/,'')}?d=identicon`;

  return (
    <div className="flex items-center gap-3 text-sm">
      <a href="/profile" className="flex items-center gap-2 hover:underline">
        <Image src={avatar} className="w-6 h-6 rounded-full" alt="avatar" width={24} height={24} />
        <span>{name}</span>
      </a>
      <a href="/activity" className="hover:underline">Activity</a>
      <button onClick={logout} className="text-slate-300 hover:underline">Logout</button>
    </div>
  );
}
