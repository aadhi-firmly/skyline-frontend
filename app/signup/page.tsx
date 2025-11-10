'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { signup } from '@/lib/api'

export default function SignupPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
      })

      router.push('/login?registered=true')
    } catch (err: any) {
      setError(err.message || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative grid min-h-screen grid-cols-1 bg-[#050509] text-white md:grid-cols-[0.9fr_1.1fr]">
      <div className="relative hidden h-full overflow-hidden md:block">
        <Image
          src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=80"
          alt="Collector wearing Skyline sneakers"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
        <div className="absolute bottom-12 left-12 max-w-sm space-y-4 text-white">
          <p className="text-xs uppercase tracking-[0.35em] text-white/60">Skyline club</p>
          <h2 className="text-3xl font-semibold">Membership unlocks the launch lane.</h2>
          <p className="text-sm text-white/70">
            Be first in line for draws, get tailored looks, and earn credit on every drop.
          </p>
        </div>
      </div>

      <div className="relative flex items-center justify-center p-6 md:p-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(148,163,255,0.18),_transparent_70%)]" />
        <Card className="w-full max-w-lg border-white/15 bg-black/50 backdrop-blur-2xl">
          <CardHeader className="space-y-4 text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1 text-[11px] uppercase tracking-[0.3em] text-white/60">
              Create profile
            </div>
            <CardTitle className="text-2xl font-semibold text-white">Join Skyline membership</CardTitle>
            <CardDescription className="text-white/55">
              Create your collector identity to reserve pairs, sync orders, and track launches.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-white">Full name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Avery Chambers"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-white/40"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@skyline.club"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-white/40"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-white/40"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-white">Phone (for launch alerts)</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={formData.phone}
                  onChange={handleChange}
                  className="bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-white/40"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address" className="text-white">Shipping address (optional)</Label>
                <Input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="123 Skyline Ave, NY"
                  value={formData.address}
                  onChange={handleChange}
                  className="bg-white/5 border-white/15 text-white placeholder:text-white/40 focus:border-white/40"
                />
              </div>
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
                {loading ? 'Creating profile...' : 'Join the club'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 text-left">
            <div className="text-sm text-white/55">
              Already a member?{' '}
              <Link href="/login" className="text-white underline-offset-4 hover:underline">
                Sign in
              </Link>
            </div>
            <Link href="/" className="text-sm text-white/50 hover:text-white/70">
              ← Back to storefront
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

