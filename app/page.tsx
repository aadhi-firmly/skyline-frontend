'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { Navbar } from '@/components/layout/navbar'
import HeroPreview from '@/components/layout/hero-preview'
import { Button } from '@/components/ui/button'
import { AUTH_EVENT, getStoredSession } from '@/lib/auth'

const membershipHighlights = [
  { title: 'Members-only drops', copy: 'Reserve pairs before they go public with Skyline Priority access.' },
  { title: 'Seamless exchanges', copy: 'Free returns within 30 days and instant credit on new releases.' },
  { title: 'Tailored recommendations', copy: 'Personalized launch feed powered by your purchase history.' },
]

export default function Home() {
  const router = useRouter()
  const [showEntryPrompt, setShowEntryPrompt] = useState(false)

  const refreshSessionState = useCallback(() => {
    const { token } = getStoredSession()
    setShowEntryPrompt(!token)
  }, [])

  useEffect(() => {
    refreshSessionState()
    const handler = () => refreshSessionState()
    window.addEventListener(AUTH_EVENT, handler)
    return () => window.removeEventListener(AUTH_EVENT, handler)
  }, [refreshSessionState])

  const requireAuth = () => {
    const { token } = getStoredSession()
    const authed = Boolean(token)
    if (!authed) {
      setShowEntryPrompt(true)
      return false
    }
    return true
  }

  const handleAction = useCallback(
    (action: 'products' | 'launches' | 'collections' | 'materials') => {
      if (!requireAuth()) return
      if (action === 'products' || action === 'launches') {
        router.push('/products')
      } else if (action === 'collections' || action === 'materials') {
        document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
    [router],
  )

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#06060C] text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_top,_rgba(148,163,255,0.28),_transparent_65%)] blur-3xl" />
      <div className="pointer-events-none absolute -left-32 top-48 h-72 w-72 rounded-full bg-gradient-to-br from-[#6366f1]/30 to-[#ec4899]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-28 h-80 w-80 rounded-full bg-gradient-to-br from-[#f472b6]/30 to-[#818cf8]/25 blur-[140px]" />

      <Navbar />

      {showEntryPrompt && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-md px-6">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#07070e] p-8 text-center shadow-[0_60px_120px_-40px_rgba(99,102,241,0.55)]">
            <p className="text-xs uppercase tracking-[0.3em] text-white/55">Welcome to Skyline</p>
            <h2 className="mt-4 text-3xl font-semibold text-white">Access the Skyline storefront</h2>
            <p className="mt-3 text-sm text-white/60">
              Sign in to sync your launches or create a Skyline membership to reserve upcoming drops.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button asChild size="lg" className="rounded-full bg-white px-8 py-6 text-sm font-semibold text-gray-900 hover:bg-gray-100">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full border-white/20 bg-transparent px-8 py-6 text-sm font-semibold text-white hover:bg-white/10">
                <Link href="/signup">Join membership</Link>
              </Button>
            </div>
            <button
              onClick={() => setShowEntryPrompt(false)}
              className="mt-6 text-sm text-white/50 underline-offset-4 hover:text-white hover:underline"
            >
              Continue exploring without signing in
            </button>
          </div>
        </div>
      )}

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 pb-28 pt-10">
        <section className="flex flex-col gap-16 md:flex-row md:items-center md:justify-between md:pt-10">
          <div className="w-full max-w-xl space-y-9">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] uppercase tracking-[0.3em] text-white/60">
              New season · Skyline Originals SS26 · Launches 03.12
            </div>

            <div className="space-y-7">
              <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl md:text-[56px]">
                The next evolution of Skyline sneakers is here
              </h1>
              <p className="max-w-lg text-lg text-white/65">
                Shop men’s, women’s, and launch capsules engineered for the street and studio. Every pair is authenticated, limited, and ready to move the way you do.
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Button
                size="lg"
                className="rounded-full bg-white px-8 py-6 text-sm font-semibold uppercase tracking-[0.28em] text-gray-900 shadow-[0_40px_80px_-24px_rgba(99,102,241,0.55)] transition hover:translate-y-[-2px]"
                onClick={() => handleAction('products')}
              >
                Shop Products
                <ArrowRight className="ml-3 h-4 w-4" />
              </Button>
            </div>

            <div className="grid w-full max-w-md grid-cols-2 gap-4 text-left text-xs uppercase tracking-[0.28em] text-white/45">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-3xl font-semibold text-white">58K+</p>
                <p className="mt-2 text-[11px] text-white/50">Pairs authenticated in-store</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-3xl font-semibold text-white">36 hrs</p>
                <p className="mt-2 text-[11px] text-white/50">Door-to-door delivery window</p>
              </div>
            </div>
          </div>

          <HeroPreview className="mt-10 md:mt-0" />
        </section>

        <section id="collections" className="relative overflow-hidden rounded-[40px] border border-white/10 bg-gradient-to-br from-white/10 via-white/[0.02] to-transparent px-8 py-14">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-lg space-y-4">
              <p className="text-sm uppercase tracking-[0.35em] text-white/60">Collection spotlight</p>
              <h3 className="text-3xl font-semibold text-white">Atmos Capsule · Night Shift</h3>
              <p className="text-sm text-white/60">
                A monochrome capsule engineered with reflective trims and tactile overlays. Built for late city sessions and precision studio work.
              </p>
            </div>
            <div className="grid gap-3 text-sm text-white/55 md:grid-cols-2">
              <span className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">Responsive TRX outsole</span>
              <span className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">Hydrophobic knit panels</span>
              <span className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">Night-lumen overlays</span>
              <span className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">Limited to 1,500 pairs</span>
            </div>
          </div>
        </section>

        <section id="stories" className="space-y-10">
          <div className="space-y-3">
            <h2 className="text-3xl font-semibold text-white">Why members stay</h2>
            <p className="text-sm text-white/55">Skyline Membership keeps you synced with every release, restock, and order update.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {membershipHighlights.map((item) => (
              <div key={item.title} className="rounded-3xl border border-white/10 bg-white/5 p-6 text-left">
                <h4 className="text-base font-semibold text-white">{item.title}</h4>
                <p className="mt-3 text-sm text-white/60">{item.copy}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative mx-auto mt-6 flex w-full max-w-6xl flex-wrap items-center justify-between gap-6 px-6 pb-16 text-xs uppercase tracking-[0.3em] text-white/30">
        <div className="flex items-center gap-4">
          <span className="text-white/50">Featured in</span>
          <div className="flex gap-4 text-white/40">
            <span>Hypebeast</span>
            <span>Highsnobiety</span>
            <span>Complex</span>
            <span>Snkrs Mag</span>
          </div>
        </div>
        <div className="flex items-center gap-6 text-white/40">
          <span>Editorial</span>
          <span>Releases</span>
          <span>Support</span>
        </div>
      </footer>
    </div>
  )
}
