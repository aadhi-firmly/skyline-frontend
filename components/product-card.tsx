import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  name: string
  caption: string
  price: string
  image: string
  badge?: string
  href?: string
  className?: string
  onRequireAuth?: () => boolean
  meta?: Array<{ label: string; value: string }>
  footer?: ReactNode
}

export function ProductCard({
  name,
  caption,
  price,
  image,
  badge,
  href = '#',
  className,
  onRequireAuth,
  meta,
  footer,
}: ProductCardProps) {
  return (
    <div
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition hover:border-white/20 hover:shadow-[0_40px_80px_-40px_rgba(148,163,255,0.35)]',
        className,
      )}
    >
      {badge && (
        <span className="absolute left-5 top-5 inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.32em] text-white/60">
          {badge}
        </span>
      )}

      <div className="relative mt-8 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-white/10 via-transparent to-transparent">
        <Image
          src={image}
          alt={name}
          fill
          unoptimized
          className="object-cover object-center transition duration-500 group-hover:scale-110"
        />
      </div>

      <div className="mt-6 space-y-2 text-left">
        <h3 className="text-lg font-semibold text-white">{name}</h3>
        <p className="text-sm text-white/55">{caption}</p>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="text-white font-semibold">{price}</span>
        <Link
          href={href}
          className="text-white/60 transition hover:text-white"
          onClick={(event) => {
            if (onRequireAuth && !onRequireAuth()) {
              event.preventDefault()
              event.stopPropagation()
            }
          }}
        >
          Details →
        </Link>
      </div>

      {meta && meta.length > 0 && (
        <div className="mt-4 space-y-2 text-xs text-white/55">
          {meta.map((item) => (
            <div key={`${name}-${item.label}`} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
              <span className="uppercase tracking-[0.28em] text-white/45">{item.label}</span>
              <span className="text-white/70">{item.value}</span>
            </div>
          ))}
        </div>
      )}

      {footer && <div className="mt-6">{footer}</div>}
    </div>
  )
}
