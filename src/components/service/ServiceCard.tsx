import type { Service } from '@/types'
import { Link } from 'react-router-dom'
import { Star, BadgeCheck, ArrowRight, MapPin } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'
import { capacityLine, isStay, locationLine, nightsBetween, plural, PROPERTY_TYPE_LABEL, priceUnitLabel, quoteStay } from '@/lib/stay'
import { PaintedFrame, type PlatePaint } from '@/components/frame/PaintedFrame'

interface ServiceCardProps {
  service: Service
  className?: string
  /** wide layout: photo beside the text on md+ */
  wide?: boolean
  paint?: PlatePaint
  /** Dates chosen in the search: the card then shows the total for that stay. */
  dates?: { checkIn?: string | null; checkOut?: string | null; guests?: string | null }
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            'w-3.5 h-3.5',
            star <= Math.round(rating)
              ? 'fill-marigold-400 text-marigold-500'
              : 'fill-slate-100 text-slate-300'
          )}
        />
      ))}
    </div>
  )
}

export function ServiceCard({ service, className, wide = false, paint = 'marigold', dates }: ServiceCardProps) {
  const agencyInitial = service.agency?.name?.charAt(0).toUpperCase() ?? 'A'
  const stay = isStay(service)
  const nights = stay && dates?.checkIn && dates?.checkOut ? nightsBetween(dates.checkIn, dates.checkOut) : 0
  const quote = nights > 0 ? quoteStay(service, nights) : null
  const place = locationLine(service)
  const capacity = capacityLine(service)
  const query = new URLSearchParams()
  if (stay && dates?.checkIn && dates?.checkOut) {
    query.set('checkIn', dates.checkIn)
    query.set('checkOut', dates.checkOut)
  }
  if (dates?.guests) query.set('guests', dates.guests)
  const search = query.toString() ? `?${query.toString()}` : ''

  return (
    <Link
      to={`/services/${service.slug}${search}`}
      className={cn('block group h-full', className)}
      onClick={(e) => e.stopPropagation()}
    >
      <PaintedFrame compact paint={paint} className="h-full plate-link" bodyClassName={cn('h-full flex flex-col', wide && 'md:flex-row')}>
        {/* Photo: always clean, nothing laid over it */}
        <div className={cn('relative w-full overflow-hidden bg-teal-50 flex-shrink-0', wide ? 'aspect-[16/10] md:aspect-auto md:w-3/5 md:min-h-[18rem]' : 'aspect-[16/10]')}>
          {service.thumbnail ? (
            <img
              src={service.thumbnail}
              alt={service.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-teal-700 flex items-center justify-center">
              <span className="font-display text-marigold-300 text-6xl font-extrabold select-none">
                {agencyInitial}
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col gap-2.5 flex-1 min-w-0">
          {(service.isFeatured || service.category || service.propertyType) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {service.isFeatured && (
                <span className="inline-flex items-center bg-marigold-400 text-teal-950 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  Featured
                </span>
              )}
              {(service.propertyType || service.category) && (
                <span className="inline-flex items-center bg-teal-100 text-teal-900 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  {service.propertyType ? PROPERTY_TYPE_LABEL[service.propertyType] : service.category?.name}
                </span>
              )}
            </div>
          )}

          <h3 className={cn('font-display font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-teal-700 transition-colors', wide ? 'text-xl md:text-2xl' : 'text-base')}>
            {service.title}
          </h3>

          {(place || capacity) && (
            <div className="text-sm text-slate-700 space-y-0.5">
              {place && (
                <p className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" aria-hidden="true" />
                  <span className="truncate">{place}</span>
                </p>
              )}
              {capacity && <p>{capacity}</p>}
            </div>
          )}

          {service.agency && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-full bg-teal-700 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {service.agency.logo ? (
                  <img src={service.agency.logo} alt={service.agency.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-xs font-bold">
                    {service.agency.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-600 font-medium truncate">{service.agency.name}</span>
              {service.agency.isVerified && (
                <BadgeCheck className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" aria-label="Verified" />
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <StarRating rating={service.rating} />
            <span className="text-xs font-bold text-slate-700">{service.rating.toFixed(1)}</span>
            <span className="text-slate-600 text-xs">
              · {service.totalReviews} {service.totalReviews === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          <div className="border-t border-slate-200 mt-auto pt-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-display text-xl font-extrabold text-teal-800 leading-none">
                {formatCurrency(Number(service.price), service.currency)}
              </div>
              <div className="text-xs text-slate-700 mt-1 leading-tight">
                {priceUnitLabel(service.priceType)}
                {quote && (
                  <span className="block font-bold text-slate-900">
                    {formatCurrency(quote.total, service.currency)} for {plural(quote.nights, 'night')}
                  </span>
                )}
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-marigold-400 text-teal-950 text-xs font-bold px-3.5 py-2.5 rounded-xl border border-marigold-600/60 group-hover:bg-marigold-300 transition-colors flex-shrink-0">
              {stay ? 'See dates' : 'View'}
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </span>
          </div>
        </div>
      </PaintedFrame>
    </Link>
  )
}

export default ServiceCard
