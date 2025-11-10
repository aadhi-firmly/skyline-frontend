'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { AUTH_EVENT, clearStoredSession, getStoredSession } from '@/lib/auth'

const navItems = [
  { label: 'Products', href: '/products' },
  { label: 'Launches', href: '/#launches' },
  { label: 'Collections', href: '/#collections' },
  { label: 'Stories', href: '/#stories' },
]

export function Navbar() {
  const router = useRouter()
  const [userName, setUserName] = useState<string | null>(null)

  const syncSession = useCallback(() => {
    const { token, user } = getStoredSession()
    if (token && user) {
      setUserName(user.name || user.email || 'Member')
    } else {
      setUserName(null)
    }
  }, [])

  useEffect(() => {
    syncSession()
    const handler = () => syncSession()
    window.addEventListener(AUTH_EVENT, handler)
    return () => window.removeEventListener(AUTH_EVENT, handler)
  }, [syncSession])

  const handleLogout = () => {
    clearStoredSession()
    router.push('/login')
  }

  return (
    <header className="relative z-20 w-full">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight text-white">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 backdrop-blur-lg">
            <svg aria-hidden viewBox="0 0 32 32" className="h-5 w-5 text-white">
              <path
                fill="currentColor"
                d="M6 8.4C6 5.418 8.418 3 11.4 3h9.2C23.582 3 26 5.418 26 8.4v9.2c0 2.982-2.418 5.4-5.4 5.4h-3.7L11.39 29 13 23H11.4C8.418 23 6 20.582 6 17.6V8.4Z"
              />
            </svg>
          </span>
          <span className="text-base font-medium uppercase tracking-[0.32em] text-white/80">
            Skyline
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-white/70 lg:flex">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href} className="transition hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>

        {userName ? (
          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-medium text-white/75 md:inline">Hi, {userName}</span>
            <Button
              size="sm"
              onClick={handleLogout}
              className="rounded-full border border-white/20 bg-transparent px-6 text-sm font-semibold text-white shadow-[0_18px_40px_-18px_rgba(148,163,255,0.35)] transition hover:bg-white/10"
            >
              Logout
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden text-sm font-medium text-white/70 transition hover:text-white md:inline">
              Sign in
            </Link>
            <Button
              size="sm"
              asChild
              className="rounded-full border border-white/10 bg-white px-6 text-sm font-semibold text-gray-900 shadow-[0_18px_40px_-18px_rgba(148,163,255,0.55)] transition hover:translate-y-[-1px]"
            >
              <Link href="/signup">Join membership</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
