import type { Agency } from '@/types'
import { Link } from 'react-router-dom'
import { MapPin, Star, BadgeCheck, Briefcase, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PaintedFrame, type PlatePaint } from '@/components/frame/PaintedFrame'

interface AgencyCardProps {
  agency: Agency
  paint?: PlatePaint
}

export function AgencyCard({ agency, paint = 'teal' }: AgencyCardProps) {
  const initial = agency.name.charAt(0).toUpperCase()
  const location = [agency.city, agency.country].filter(Boolean).join(', ')

  return (
    <Link to={`/agencies/${agency.slug}`} className="block group h-full">
      <PaintedFrame compact paint={paint} className="h-full plate-link" bodyClassName="h-full flex flex-col">
        <div className="relative h-28 overflow-hidden bg-teal-700">
          {agency.coverImage && (
            <img src={agency.coverImage} alt={`${agency.name} cover`} className="w-full h-full object-cover" />
          )}
        </div>

        <div className="px-4 pb-4 flex flex-col gap-2 flex-1">
          <div className="relative -mt-8 mb-1">
            <div
              className={cn(
                'w-14 h-14 rounded-2xl border-[3px] border-white shadow-elevated overflow-hidden flex items-center justify-center',
                !agency.logo && 'bg-marigold-400'
              )}
            >
              {agency.logo ? (
                <img src={agency.logo} alt={agency.name} className="w-full h-full object-cover" />
              ) : (
                <span className="font-display text-teal-950 text-xl font-extrabold select-none">{initial}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="font-display font-bold text-slate-900 text-base truncate group-hover:text-teal-700 transition-colors">
              {agency.name}
            </h3>
            {agency.isVerified && <BadgeCheck className="w-4 h-4 text-teal-600 flex-shrink-0" aria-label="Verified" />}
          </div>

          {location && (
            <div className="flex items-center gap-1 text-xs text-slate-600">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-slate-500" />
              <span className="truncate">{location}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <div className="flex items-center gap-1 bg-marigold-100 rounded-full px-2.5 py-1">
              <Star className="w-3 h-3 fill-marigold-400 text-marigold-600" />
              <span className="text-xs font-bold text-marigold-900">{agency.rating.toFixed(1)}</span>
              <span className="text-xs text-marigold-800">({agency.totalReviews})</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-600">
              <Briefcase className="w-3.5 h-3.5 text-slate-500" />
              <span>{agency.totalBookings.toLocaleString()} bookings</span>
            </div>
          </div>

          <div className="mt-auto pt-2">
            <span className="w-full inline-flex items-center justify-center gap-2 bg-teal-50 group-hover:bg-teal-700 text-teal-800 group-hover:text-white border border-teal-200 group-hover:border-teal-700 text-sm font-bold py-2.5 rounded-xl transition-colors">
              View profile
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </PaintedFrame>
    </Link>
  )
}

export default AgencyCard
