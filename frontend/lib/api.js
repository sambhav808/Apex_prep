'use client'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api'

export function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('apex_token')
}
export function setToken(t) {
  if (typeof window === 'undefined') return
  localStorage.setItem('apex_token', t)
}
export function getUser() {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem('apex_user') || 'null') } catch { return null }
}
export function setUser(u) {
  if (typeof window === 'undefined') return
  localStorage.setItem('apex_user', JSON.stringify(u))
}
export function clearAuth() {
  if (typeof window === 'undefined') return
  localStorage.removeItem('apex_token'); localStorage.removeItem('apex_user')
}

export function getAuthHeaders() {
  const t = getToken()
  return t ? { Authorization: `Bearer ${t}` } : {}
}

export async function apiFetch(path, opts={}) {
  const headers = { ...(opts.headers||{}), ...getAuthHeaders() }
  // If sending JSON, set content-type; but skip if body is FormData
  const isForm = (typeof window !== 'undefined') && (opts.body instanceof FormData)
  if (!isForm) headers['Content-Type'] = headers['Content-Type'] || 'application/json'
  const res = await fetch(`${API_BASE}${path}`, {
    headers,
    credentials: 'include',
    ...opts,
  })
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error || data?.message || res.statusText || 'Request failed';
    throw new Error(msg);
  }
  return data;
}

export function requireAuth() {
  if (typeof window === 'undefined') return null;
  const token = getToken();
  if (!token) {
    window.location.href = '/login';
    return null;
  }
  return token;
}

export const api = {
  get: (path, opts = {}) => apiFetch(path, { method: 'GET', ...opts }),
  post: (path, body, opts = {}) =>
    apiFetch(path, {
      method: 'POST',
      body: (typeof window !== 'undefined' && body instanceof FormData) ? body : JSON.stringify(body),
      ...opts,
    }),
  patch: (path, body, opts = {}) =>
    apiFetch(path, {
      method: 'PATCH',
      body: (typeof window !== 'undefined' && body instanceof FormData) ? body : JSON.stringify(body),
      ...opts,
    }),
  delete: (path, opts = {}) => apiFetch(path, { method: 'DELETE', ...opts }),
};
