import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PaintedFrame, type PlatePaint } from '@/components/frame/PaintedFrame'

interface CategoryCardProps {
  category: {
    id?: number
    name: string
    slug: string
    icon?: string
    _count?: { services: number }
  }
  onClick?: () => void
  tilt?: number
  paint?: PlatePaint
  swing?: boolean
  delay?: number
  className?: string
}

type Motif = 'apartment' | 'house' | 'hotel' | 'travel' | 'generic'

export function motifFor(name: string, slug = ''): Motif {
  const k = `${name} ${slug}`.toLowerCase()
  if (k.includes('apartment')) return 'apartment'
  if (k.includes('house')) return 'house'
  if (k.includes('hotel')) return 'hotel'
  if (k.includes('travel') || k.includes('package') || k.includes('tour')) return 'travel'
  return 'generic'
}

const paintFor: Record<Motif, PlatePaint> = {
  apartment: 'marigold',
  house: 'magenta',
  hotel: 'parrot',
  travel: 'teal',
  generic: 'marigold',
}

/** Painted scenes authored for the plates. Flat enamel colors, no photos. */
export function CategoryMotif({ motif, className }: { motif: Motif; className?: string }) {
  return (
    <svg viewBox="0 0 200 120" role="img" aria-hidden="true" className={className} focusable="false">
      <rect width="200" height="120" fill="#c9ebe6" />
      <circle cx="162" cy="30" r="15" fill="#ffc21a" />
      <path d="M0 104h200v16H0z" fill="#3db52e" />
      {motif === 'apartment' && (
        <g>
          <rect x="52" y="22" width="68" height="82" fill="#d4146e" />
          <rect x="120" y="46" width="34" height="58" fill="#0f6f68" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2].map((c) => (
              <rect key={`${r}${c}`} x={60 + c * 20} y={30 + r * 18} width="12" height="11" fill="#ffecb3" />
            ))
          )}
          {[0, 1, 2].map((r) => (
            <rect key={`b${r}`} x="130" y={54 + r * 16} width="14" height="9" fill="#ffecb3" />
          ))}
          <rect x="80" y="86" width="12" height="18" fill="#063533" />
        </g>
      )}
      {motif === 'house' && (
        <g>
          <path d="M50 58 100 20l50 38z" fill="#d4146e" />
          <rect x="60" y="58" width="80" height="46" fill="#ffecb3" />
          <rect x="92" y="74" width="16" height="30" fill="#0f6f68" />
          <rect x="68" y="68" width="16" height="14" fill="#34a498" />
          <rect x="116" y="68" width="16" height="14" fill="#34a498" />
          <rect x="120" y="24" width="10" height="20" fill="#8f0c4a" />
        </g>
      )}
      {motif === 'hotel' && (
        <g>
          <rect x="62" y="18" width="76" height="86" fill="#0f6f68" />
          <rect x="52" y="12" width="96" height="10" fill="#ffc21a" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2].map((c) => (
              <rect key={`${r}${c}`} x={72 + c * 20} y={30 + r * 17} width="12" height="10" fill={(r + c) % 2 ? '#ffecb3' : '#ffc21a'} />
            ))
          )}
          <path d="M88 104V88a12 12 0 0 1 24 0v16z" fill="#d4146e" />
        </g>
      )}
      {motif === 'travel' && (
        <g>
          <path d="M0 104 52 60l34 30 36-48 78 62z" fill="#0f6f68" />
          <path d="M122 42l16 20-8 3z" fill="#fff" />
          <g transform="translate(70 24) rotate(-18)">
            <path d="M0 8h44l10-8 6 2-6 8 6 8-6 2-10-8H0z" fill="#d4146e" />
            <path d="M16 8 6-6l6-1 16 15z" fill="#8f0c4a" />
          </g>
        </g>
      )}
      {motif === 'generic' && (
        <g>
          <rect x="70" y="40" width="60" height="64" rx="6" fill="#d4146e" />
          <rect x="84" y="28" width="32" height="14" rx="4" fill="none" stroke="#8f0c4a" strokeWidth="5" />
          <rect x="70" y="60" width="60" height="8" fill="#ffc21a" />
        </g>
      )}
    </svg>
  )
}

export function CategoryCard({ category, onClick, tilt = 0, paint, swing, delay, className }: CategoryCardProps) {
  const motif = motifFor(category.name, category.slug)
  const count = category._count?.services

  return (
    <Link
      to={category.id ? `/services?categoryId=${category.id}` : '/services'}
      onClick={onClick}
      className={cn('block group', className)}
    >
      <PaintedFrame
        compact
        paint={paint ?? paintFor[motif]}
        tilt={tilt}
        swing={swing}
        delay={delay}
        className="plate-link"
      >
        <CategoryMotif motif={motif} className="w-full h-auto block" />
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-display font-bold text-slate-900 text-lg leading-tight">{category.name}</p>
            {typeof count === 'number' && (
              <p className="text-xs font-medium text-slate-600 mt-0.5">
                {count} {count === 1 ? 'listing' : 'listings'}
              </p>
            )}
          </div>
          <span className="flex-shrink-0 w-8 h-8 rounded-full bg-marigold-400 text-teal-950 flex items-center justify-center group-hover:bg-marigold-300">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </PaintedFrame>
    </Link>
  )
}

export default CategoryCard
