'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'

const heroBanners = [
  {
    title: 'Vivid Velocity',
    quote: '“Lightweight energy built for relentless pace.”',
    subtitle: 'Skyline Design Lab · 2026 capsule',
    image: '/hero/hero-volt.jpg',
  },
  {
    title: 'Crafted Layers',
    quote: '“Textures, tones, and precision stitched for city rhythm.”',
    subtitle: 'Atmos Collection · Limited supply',
    image: '/hero/hero-multi.jpg',
  },
  {
    title: 'Iconic Heritage',
    quote: '“Classic forms, modern cushioning, unmistakable Skyline DNA.”',
    subtitle: 'Heritage Reissue · Available to members first',
    image: '/hero/hero-heritage.jpg',
  },
]

export default function HeroPreview({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative w-full max-w-3xl space-y-5 rounded-[32px] border border-white/10 bg-[#0c0d16]/80 p-6 shadow-[0_32px_96px_-40px_rgba(99,102,241,0.5)] backdrop-blur-3xl',
        className,
      )}
    >
      {heroBanners.map((banner, index) => (
        <div
          key={banner.title}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5"
        >
          <div
            className={cn(
              'grid items-center gap-0 md:grid-cols-[1.2fr_0.8fr]',
              index === 1 ? 'md:grid-cols-[0.8fr_1.2fr]' : undefined,
            )}
          >
            <div
              className={cn(
                'relative flex h-44 w-full items-center justify-start pr-4 md:order-last',
                index === 1 ? 'md:order-first md:justify-end md:pl-4 md:pr-0' : undefined,
              )}
            >
              <div className="relative h-full w-full max-w-xs overflow-hidden rounded-3xl border border-white/15 bg-black/40">
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  unoptimized
                  className="object-cover"
                  priority
                />
              </div>
            </div>
            <div
              className={cn(
                'flex flex-col justify-center gap-4 p-6 md:order-first',
                index === 1 ? 'md:order-last md:text-right md:items-end' : undefined,
              )}
            >
              <p className="text-xs uppercase tracking-[0.3em] text-white/60">Skyline Studio</p>
              <h3 className="text-2xl font-semibold text-white md:text-3xl">{banner.title}</h3>
              <p className="text-sm text-white/70 md:text-base">{banner.quote}</p>
              <p className="text-xs text-white/55">{banner.subtitle}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

