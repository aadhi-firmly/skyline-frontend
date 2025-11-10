'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { login } from '@/lib/api'
import { setStoredSession, type StoredUser } from '@/lib/auth'

const CAMPAIGN_IMAGE = '/hero/hero-multi.jpg'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchParams.get('registered') === 'true') {
      setSuccess('Profile created. Sign in to secure upcoming drops.')
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await login({ email, password })

      if (response.token && response.user) {
        setStoredSession(response.token, response.user as StoredUser)
        router.push('/')
      } else {
        setError('Invalid credentials. Please try again.')
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md border-white/15 bg-black/50 backdrop-blur-2xl">
      <CardHeader className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1 text-[11px] uppercase tracking-[0.3em] text-white/60">
          Skyline membership
        </div>
        <CardTitle className="text-2xl font-semibold text-white text-left">Sign in to continue</CardTitle>
        <CardDescription className="text-left text-white/55">
          Access your orders, wishlists, and reserved launches. Your credentials unlock priority drop lanes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-white">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@skyline.club"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-white/40"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-white">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-white/40"
            />
          </div>
          {success && (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              {success}
            </div>
          )}
          {error && (
            <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}
          <Button
            type="submit"
            className="w-full rounded-full bg-white text-gray-900 hover:bg-gray-100"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Enter Skyline'}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-4 text-left">
        <Link href="#" className="text-sm text-white/50 hover:text-white/70">
          Forgot password?
        </Link>
        <div className="text-sm text-white/55">
          Need an account?{' '}
          <Link href="/signup" className="text-white underline-offset-4 hover:underline">
            Join Skyline Club
          </Link>
        </div>
      </CardFooter>
    </Card>
  )
}

export default function LoginPage() {
  return (
    <div className="relative grid min-h-screen grid-cols-1 bg-[#050509] text-white md:grid-cols-[1.1fr_0.9fr]">
      <div className="relative hidden h-full overflow-hidden md:block">
        <Image
          src={CAMPAIGN_IMAGE}
          alt="Skyline campaign"
          fill
          unoptimized
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
        <div className="absolute bottom-12 left-12 max-w-sm space-y-4 text-white">
          <p className="text-xs uppercase tracking-[0.35em] text-white/60">Campaign · Skyline Studio</p>
          <h2 className="text-3xl font-semibold">Ignite every stride.</h2>
          <p className="text-sm text-white/70">
            Powered-hue uppers and responsive cushioning built for relentless pace. Experience Skyline Vapour in full colour.
          </p>
        </div>
      </div>

      <div className="relative flex items-center justify-center p-6 md:p-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(148,163,255,0.18),_transparent_70%)]" />
        <Suspense
          fallback={
            <Card className="w-full max-w-md border-white/15 bg-black/50 backdrop-blur-2xl">
              <CardContent className="pt-6">
                <div className="text-white text-center">Loading...</div>
              </CardContent>
            </Card>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
