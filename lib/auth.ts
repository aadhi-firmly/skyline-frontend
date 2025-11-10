'use client'

export interface StoredUser {
  id?: number
  user_id?: number
  name?: string
  email?: string
  [key: string]: unknown
}

export const AUTH_EVENT = 'auth-changed'

const AUTH_API_URL =
  process.env.NEXT_PUBLIC_AUTH_API_URL || 'https://auth-worker.aadhi18082003.workers.dev'

export function setStoredSession(token: string, user: StoredUser) {
  if (typeof window === 'undefined') return
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function getStoredSession(): { token: string | null; user: StoredUser | null } {
  if (typeof window === 'undefined') return { token: null, user: null }
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  const user = userStr ? (JSON.parse(userStr) as StoredUser) : null
  return { token, user }
}

export function clearStoredSession() {
  if (typeof window === 'undefined') return
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export async function fetchSession(): Promise<{ token: string | null; user: StoredUser | null }> {
  return getStoredSession()
}

export async function fetchProfile(token: string): Promise<{ user: StoredUser }> {
  const res = await fetch(`${AUTH_API_URL}/profile`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data?.error || 'Failed to fetch profile')
  }

  return data as { user: StoredUser }
}
