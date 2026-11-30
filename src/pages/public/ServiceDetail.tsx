import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Star,
  BadgeCheck,
  Check,
  AlertCircle,
  MapPin,
  ChevronRight,
  Users,
  BedDouble,
  Bed,
  Bath,
  ExternalLink,
  LogIn,
  LogOut,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { getServiceBySlug, getServiceReviews } from '@/api/service.api'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { PaintedFrame } from '@/components/frame/PaintedFrame'
import { PhotoGallery } from '@/components/service/PhotoGallery'
import { BookingPanel, BookSheet, MobileBookBar } from '@/components/service/BookingPanel'
import { useBookingForm } from '@/components/service/useBookingForm'
import { cn, formatDate } from '@/lib/utils'
import {
  amenityDef,
  CANCELLATION_LABEL,
  CANCELLATION_NOTE,
  CANCELLATION_TEXT,
  formatClock,
  isStay,
  isTravelPackage,
  locationLine,
  mapsUrl,
  plural,
  PROPERTY_TYPE_LABEL,
} from '@/lib/stay'
import type { Review, Service } from '@/types'

// ─── Star Rating ───────────────────────────────────────────────────────────────

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'
  return (
    <div className="flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(cls, s <= Math.round(rating) ? 'fill-marigold-400 text-marigold-600' : 'fill-slate-100 text-slate-400')}
        />
      ))}
    </div>
  )
}

// ─── Skeleton Layout ──────────────────────────────────────────────────────────

function ServiceDetailSkeleton() {
  return (
    <div className="bg-paper min-h-screen pt-28" aria-busy="true" aria-label="Loading listing">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6 animate-pulse motion-reduce:animate-none">
          <div className="aspect-[16/10] w-full rounded-2xl bg-teal-100/70" />
          <div className="h-8 bg-teal-100/70 rounded w-3/4" />
          <div className="h-4 bg-teal-100/70 rounded w-1/2" />
        </div>
        <div className="h-80 rounded-2xl bg-teal-100/70 animate-pulse motion-reduce:animate-none" />
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="py-6 first:pt-0 last:pb-0 border-b border-slate-200 last:border-b-0">
      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-teal-900 mb-3">{title}</h2>
      {children}
    </section>
  )
}

function Fact({ Icon, children }: { Icon: typeof Users; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2 text-sm font-semibold text-slate-800">
      <Icon className="w-5 h-5 text-teal-700" aria-hidden="true" />
      {children}
    </li>
  )
}

function ReviewList({ reviews }: { reviews: Review[] }) {
  return (
    <ul className="space-y-5 list-none">
      {reviews.map((r) => (
        <li key={r.id} className="flex gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-teal-700 flex items-center justify-center flex-shrink-0">
            {r.user?.avatar ? (
              <img src={r.user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-white text-sm font-bold">{r.user?.name?.charAt(0).toUpperCase() ?? 'G'}</span>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-bold text-slate-900 text-sm">{r.user?.name ?? 'Guest'}</span>
              <span className="text-xs text-slate-600">{formatDate(r.createdAt)}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <StarRating rating={r.rating} />
              <span className="sr-only">{r.rating} out of 5 stars</span>
            </div>
            {r.comment && <p className="text-sm text-slate-800 leading-relaxed mt-1.5 max-w-[65ch]">{r.comment}</p>}
            {r.reply && (
              <p className="text-sm text-slate-700 leading-relaxed mt-2 pl-3 border-l-2 border-slate-300">
                <span className="font-bold">Host reply: </span>
                {r.reply}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

// ─── Booking area (needs a loaded listing) ────────────────────────────────────

function BookingArea({ service }: { service: Service }) {
  const b = useBookingForm(service)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [sheetOpen, setSheetOpen] = useState(false)

  if (isDesktop) {
    return (
      <PaintedFrame paint="magenta" tilt={0.4} bodyClassName="p-5 sm:p-6">
        <BookingPanel b={b} />
      </PaintedFrame>
    )
  }
  return (
    <>
      <MobileBookBar b={b} onOpen={() => setSheetOpen(true)} />
      <BookSheet open={sheetOpen} onClose={() => setSheetOpen(false)} b={b} />
    </>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>()

  const { data, loading, error } = useApi<Service>(() => getServiceBySlug(slug!), { immediate: true, deps: [slug] })
  const service = data

  const { data: reviewsData } = useApi<Review[]>(
    () => (service ? getServiceReviews(service.id) : Promise.resolve([])),
    { immediate: !!service, deps: [service?.id] }
  )
  const reviews = Array.isArray(reviewsData) ? reviewsData : []

  if (loading) return <ServiceDetailSkeleton />

  if (error || !service) {
    return (
      <div className="min-h-screen bg-paper pt-28 flex items-center justify-center px-4">
        <div className="text-center" role="alert">
          <h1 className="font-display text-3xl font-extrabold text-teal-900 mb-2">Listing not found</h1>
          <p className="text-slate-700 mb-5">{error ?? 'This listing may have been removed.'}</p>
          <Link to="/services">
            <Button variant="outline">Browse listings</Button>
          </Link>
        </div>
      </div>
    )
  }

  const agency = service.agency
  const agencyInitial = agency?.name?.charAt(0).toUpperCase() ?? ''
  const stay = isStay(service)
  const pkg = isTravelPackage(service)
  const place = locationLine(service, true)
  const map = mapsUrl(service)
  const photos = Array.from(new Set([service.thumbnail, ...(service.gallery ?? [])].filter((p): p is string => !!p)))
  const amenities = (service.amenities ?? []).map(amenityDef)
  const rules = (service.houseRules ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
  const hasFacts = !!(service.maxGuests || service.bedrooms || service.beds || service.bathrooms)

  return (
    <div className="bg-paper min-h-screen pb-24 lg:pb-0">
      <div className="bg-teal-900 pt-24 lg:pt-28 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-teal-100">
            <Link to="/" className="hover:text-marigold-300 underline-offset-4 hover:underline py-2">Home</Link>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
            <Link to="/services" className="hover:text-marigold-300 underline-offset-4 hover:underline py-2">Listings</Link>
            {service.category && (
              <>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
                <Link to={`/services?categoryId=${service.category.id}`} className="hover:text-marigold-300 underline-offset-4 hover:underline py-2">
                  {service.category.name}
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
      <div className="bunting bg-teal-900" aria-hidden="true" style={{ backgroundColor: 'var(--color-teal-900)' }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6 min-w-0">
            <PhotoGallery photos={photos} title={service.title} fallbackLetter={agencyInitial || 'D'} />

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {service.isFeatured && <Badge variant="warning">Featured</Badge>}
                {service.propertyType ? (
                  <Badge variant="info">{PROPERTY_TYPE_LABEL[service.propertyType]}</Badge>
                ) : (
                  service.category && <Badge variant="info">{service.category.name}</Badge>
                )}
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-extrabold text-teal-900 leading-tight">{service.title}</h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-700 mt-3">
                {place && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-teal-700" aria-hidden="true" />
                    <span className="font-semibold text-slate-800">{place}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <StarRating rating={service.rating} size="sm" />
                  <span className="font-bold text-slate-900">{service.rating.toFixed(1)}</span>
                  <span>({service.totalReviews} {service.totalReviews === 1 ? 'review' : 'reviews'})</span>
                </div>
                {service.duration && (
                  <span>{service.duration} {service.durationUnit ?? 'days'}</span>
                )}
              </div>

              {hasFacts && (
                <ul className="flex flex-wrap gap-x-6 gap-y-2 mt-4 pt-4 border-t border-slate-200 list-none" aria-label="Key facts">
                  {service.maxGuests ? <Fact Icon={Users}>{plural(service.maxGuests, 'guest')}</Fact> : null}
                  {service.bedrooms != null && service.bedrooms > 0 ? <Fact Icon={BedDouble}>{plural(service.bedrooms, 'bedroom')}</Fact> : null}
                  {service.beds != null && service.beds > 0 ? <Fact Icon={Bed}>{plural(service.beds, 'bed')}</Fact> : null}
                  {service.bathrooms != null && service.bathrooms > 0 ? <Fact Icon={Bath}>{plural(service.bathrooms, 'bathroom')}</Fact> : null}
                </ul>
              )}
            </div>

            {agency && (
              <Link
                to={`/agencies/${agency.slug}`}
                className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-teal-900/15 hover:border-teal-600 group min-h-11"
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center bg-teal-700 flex-shrink-0">
                  {agency.logo ? (
                    <img src={agency.logo} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-lg font-bold">{agencyInitial}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-700 leading-tight">Hosted by</p>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-bold text-slate-900 group-hover:text-teal-700 truncate">{agency.name}</span>
                    {agency.isVerified && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 flex-shrink-0">
                        <BadgeCheck className="w-4 h-4 text-teal-600" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>
                  {(agency.city || agency.country) && (
                    <div className="flex items-center gap-1 text-xs text-slate-700 mt-0.5">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      <span>{[agency.city, agency.country].filter(Boolean).join(', ')}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 text-sm">
                  <Star className="w-4 h-4 fill-marigold-400 text-marigold-600" aria-hidden="true" />
                  <span className="font-bold text-slate-800">{Number(agency.rating ?? 0).toFixed(1)}</span>
                  {agency.totalReviews != null && <span className="text-xs text-slate-600">({agency.totalReviews})</span>}
                </div>
              </Link>
            )}

            {/* Details: one white panel, sections divided by rules */}
            <div className="bg-white rounded-2xl border border-teal-900/15 p-5 sm:p-7">
              <Section title={stay ? 'About this place' : pkg ? 'About this trip' : 'About this listing'}>
                <p className="text-slate-800 leading-relaxed whitespace-pre-line max-w-[70ch]">{service.description}</p>
              </Section>

              {stay && amenities.length > 0 && (
                <Section title="What this place offers">
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 list-none">
                    {amenities.map(({ key, label, Icon }) => (
                      <li key={key} className="flex items-center gap-3 min-h-11 text-slate-800 border-b border-slate-100">
                        <Icon className="w-5 h-5 text-teal-700 flex-shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {!stay && service.features && service.features.length > 0 && (
                <Section title="What's included">
                  <ul className="space-y-2.5 list-none">
                    {service.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-parrot-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-parrot-800" aria-hidden="true" />
                        </span>
                        <span className="text-sm text-slate-800 leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {(service.address || service.city || map) && (
                <Section title="Where it is">
                  <p className="text-slate-800">
                    {[service.address, service.area, service.city, service.country].filter(Boolean).join(', ')}
                  </p>
                  {map && (
                    <a
                      href={map}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 min-h-11 px-4 rounded-xl border-2 border-teal-600/40 bg-white text-teal-800 text-sm font-bold hover:bg-teal-50"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      Open in Maps
                    </a>
                  )}
                </Section>
              )}

              {stay && (service.checkInTime || service.checkOutTime || service.minNights || service.maxNights) && (
                <Section title="Check-in and check-out">
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                    {service.checkInTime && (
                      <div className="flex items-center gap-3">
                        <LogIn className="w-5 h-5 text-teal-700" aria-hidden="true" />
                        <div>
                          <dt className="text-xs text-slate-700">Check-in from</dt>
                          <dd className="font-bold text-slate-900">{formatClock(service.checkInTime)}</dd>
                        </div>
                      </div>
                    )}
                    {service.checkOutTime && (
                      <div className="flex items-center gap-3">
                        <LogOut className="w-5 h-5 text-teal-700" aria-hidden="true" />
                        <div>
                          <dt className="text-xs text-slate-700">Check-out by</dt>
                          <dd className="font-bold text-slate-900">{formatClock(service.checkOutTime)}</dd>
                        </div>
                      </div>
                    )}
                  </dl>
                  {(service.minNights || service.maxNights) && (
                    <p className="text-sm text-slate-700 mt-3">
                      {service.minNights && service.minNights > 1 ? `Minimum stay ${plural(service.minNights, 'night')}. ` : ''}
                      {service.maxNights ? `Maximum stay ${plural(service.maxNights, 'night')}.` : ''}
                    </p>
                  )}
                </Section>
              )}

              {(rules.length > 0 || (service.requirements && service.requirements.length > 0)) && (
                <Section title={stay ? 'House rules' : 'Before you book'}>
                  {rules.length > 0 && (
                    <ul className="space-y-2 list-none">
                      {rules.map((line, i) => (
                        <li key={i} className="text-sm text-slate-800 leading-relaxed max-w-[70ch]">{line}</li>
                      ))}
                    </ul>
                  )}
                  {service.requirements && service.requirements.length > 0 && (
                    <ul className={cn('space-y-2.5 list-none', rules.length > 0 && 'mt-4')}>
                      {service.requirements.map((req, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-marigold-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <AlertCircle className="w-3 h-3 text-marigold-800" aria-hidden="true" />
                          </span>
                          <span className="text-sm text-slate-800 leading-relaxed">{req}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>
              )}

              {(stay || pkg) && service.cancellationPolicy && (
                <Section title="Cancellation policy">
                  <p className="text-slate-800 max-w-[70ch]">
                    <span className="font-bold">{CANCELLATION_LABEL[service.cancellationPolicy]}.</span>{' '}
                    {CANCELLATION_TEXT[service.cancellationPolicy]}
                  </p>
                  <p className="text-sm text-slate-700 mt-2 max-w-[70ch]">{CANCELLATION_NOTE}</p>
                </Section>
              )}

              <Section title={`Reviews (${service.totalReviews})`}>
                {service.totalReviews === 0 ? (
                  <p className="text-sm text-slate-700">No reviews yet. Reviews come from guests who completed a booking.</p>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-4xl font-extrabold text-teal-900">{service.rating.toFixed(1)}</span>
                      <div>
                        <StarRating rating={service.rating} size="md" />
                        <p className="text-xs text-slate-700 mt-0.5">
                          {service.totalReviews} {service.totalReviews === 1 ? 'review' : 'reviews'}
                        </p>
                      </div>
                    </div>
                    {reviews.length > 0 && <ReviewList reviews={reviews} />}
                  </div>
                )}
              </Section>
            </div>
          </div>

          {/* Booking plate (desktop) or bottom bar and sheet (phone) */}
          <div className="lg:col-span-1 lg:sticky lg:top-24">
            <BookingArea service={service} />
          </div>
        </div>
      </div>
    </div>
  )
}
