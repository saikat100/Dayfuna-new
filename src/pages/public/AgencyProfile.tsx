import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  MapPin,
  Star,
  BadgeCheck,
  Globe,
  Phone,
  Mail,
  Briefcase,
  Users,
  MessageSquare,
  ChevronRight,
  Building2,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getAgencyBySlug } from '@/api/agency.api'
import { getServices } from '@/api/service.api'
import { ServiceCard } from '@/components/service/ServiceCard'
import { Badge } from '@/components/ui/Badge'
import { cn, formatDate } from '@/lib/utils'
import type { Agency, Service } from '@/types'
import { PaintedFrame } from '@/components/frame/PaintedFrame'

// ─── Tab Type ──────────────────────────────────────────────────────────────────

type Tab = 'services' | 'reviews' | 'about'

// ─── Star Rating ───────────────────────────────────────────────────────────────

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'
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

function StatItem({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ElementType }) {
  return (
    <div className="flex items-center gap-3 py-4 px-5">
      <Icon className="w-5 h-5 text-teal-700 flex-shrink-0" aria-hidden="true" />
      <div>
        <div className="font-display text-xl font-extrabold text-slate-900 leading-none">{value}</div>
        <div className="text-xs text-slate-700 mt-1">{label}</div>
      </div>
    </div>
  )
}

function AgencyProfileSkeleton() {
  return (
    <div className="bg-paper min-h-screen animate-pulse motion-reduce:animate-none" aria-busy="true" aria-label="Loading profile">
      <div className="h-64 bg-teal-800" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-24 bg-teal-100/70 rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-72 bg-teal-100/70 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AgencyProfile() {
  const { slug } = useParams<{ slug: string }>()
  const [activeTab, setActiveTab] = useState<Tab>('services')

  const { data: agencyData, loading, error } = useApi<Agency>(
    () => getAgencyBySlug(slug!),
    { immediate: true, deps: [slug] }
  )

  const agency = (agencyData as any)?.data ?? agencyData as Agency | null

  const [page, setPage] = useState(1)
  const PAGE_SIZE = 12

  const { data: servicesData, loading: servicesLoading } = useApi<{ data: Service[]; meta: { total: number; totalPages: number } }>(
    () => getServices({ page, limit: PAGE_SIZE, agencyId: agency?.id }),
    { immediate: !!agency, deps: [agency?.id, page] }
  )

  const services: Service[] = servicesData?.data ?? []
  const totalPages = servicesData?.meta?.totalPages ?? 1
  const totalListings = servicesData?.meta?.total ?? services.length

  const TABS: { id: Tab; label: string }[] = [
    { id: 'services', label: 'Listings' },
    { id: 'reviews', label: `Reviews (${agency?.totalReviews ?? 0})` },
    { id: 'about', label: 'About' },
  ]

  if (loading) return <AgencyProfileSkeleton />

  if (error || !agency) {
    return (
      <div className="min-h-screen bg-paper pt-28 flex items-center justify-center px-4">
        <div className="text-center" role="alert">
          <h1 className="font-display text-3xl font-extrabold text-teal-900 mb-2">Host not found</h1>
          <p className="text-slate-700 mb-5">{error ?? 'This profile may have been removed.'}</p>
          <Link to="/agencies" className="inline-flex items-center min-h-11 text-teal-800 font-bold underline underline-offset-4">
            Browse hosts and agencies
          </Link>
        </div>
      </div>
    )
  }

  const location = [agency.city, agency.country].filter(Boolean).join(', ')
  const initial = agency.name.charAt(0).toUpperCase()
  const contactRow = 'flex items-center gap-3 text-sm text-slate-800 hover:text-teal-700 min-h-11'
  const iconBox = 'w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0'

  return (
    <div className="bg-paper min-h-screen">
      {/* Cover: clean photo or painted teal */}
      <div className="relative bg-teal-900 pt-24 lg:pt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-teal-100 pb-3">
            <Link to="/" className="py-2 hover:text-marigold-300 hover:underline underline-offset-4">Home</Link>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
            <Link to="/agencies" className="py-2 hover:text-marigold-300 hover:underline underline-offset-4">Hosts and agencies</Link>
          </nav>
        </div>
        <div className="h-44 md:h-60 overflow-hidden bg-teal-700">
          {agency.coverImage && (
            <img src={agency.coverImage} alt={`${agency.name} cover`} className="w-full h-full object-cover" />
          )}
        </div>
        <div className="bunting" aria-hidden="true" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PaintedFrame paint="teal" className="-mt-12 relative" bodyClassName="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 relative z-[1]">
            <div className="w-24 h-24 rounded-2xl border-4 border-white ring-2 ring-teal-700 overflow-hidden flex items-center justify-center bg-marigold-400 flex-shrink-0 -mt-14 sm:mt-0 shadow-elevated">
              {agency.logo ? (
                <img src={agency.logo} alt={agency.name} className="w-full h-full object-cover" />
              ) : (
                <span className="font-display text-teal-950 text-4xl font-extrabold select-none" aria-hidden="true">{initial}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="font-display text-2xl md:text-3xl font-extrabold text-teal-900">{agency.name}</h1>
                {agency.isVerified && (
                  <span className="inline-flex items-center gap-1 bg-teal-100 text-teal-900 rounded-full px-2.5 py-0.5 text-xs font-bold">
                    <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Verified
                  </span>
                )}
                {!agency.isActive && <Badge variant="danger">Inactive</Badge>}
              </div>
              {location && (
                <div className="flex items-center gap-1 text-sm text-slate-700">
                  <MapPin className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>{location}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap divide-x divide-slate-200 border-t border-slate-200 mt-5 -mx-2 relative z-[1]">
            <StatItem label="Bookings" value={agency.totalBookings} icon={Briefcase} />
            <StatItem label="Average rating" value={agency.rating.toFixed(1)} icon={Star} />
            <StatItem label="Reviews" value={agency.totalReviews} icon={MessageSquare} />
            <StatItem label="Listings" value={servicesLoading ? '...' : services.length} icon={Building2} />
          </div>
        </PaintedFrame>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div role="tablist" aria-label="Profile sections" className="flex border-b border-teal-900/20 mb-8 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              id={`atab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls="apanel"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-6 min-h-12 text-sm font-bold whitespace-nowrap relative flex-shrink-0',
                activeTab === tab.id ? 'text-teal-900 bg-marigold-100' : 'text-slate-700 hover:bg-teal-50'
              )}
            >
              {tab.label}
              {activeTab === tab.id && <span className="absolute bottom-0 left-0 right-0 h-1 bg-marigold-500" aria-hidden="true" />}
            </button>
          ))}
        </div>

        <div id="apanel" role="tabpanel" aria-labelledby={`atab-${activeTab}`}>
          {activeTab === 'services' && (
            <div>
              {servicesLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-80 rounded-2xl bg-teal-100/70 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
                  ))}
                </div>
              ) : services.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {services.map((s, i) => (
                    <ServiceCard key={s.id} service={s} paint={(['marigold', 'magenta', 'parrot', 'teal'] as const)[i % 4]} />
                  ))}
                </div>
              ) : null}
              {!servicesLoading && totalPages > 1 && (
                <nav aria-label="Listings pages" className="flex items-center justify-center gap-3 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="min-h-11 px-5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-teal-800 hover:bg-teal-50 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-slate-700" aria-live="polite">Page {page} of {totalPages} ({totalListings} listings)</span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="min-h-11 px-5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-teal-800 hover:bg-teal-50 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Next
                  </button>
                </nav>
              )}
              {!servicesLoading && services.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Building2 className="w-10 h-10 text-teal-700 mb-3" aria-hidden="true" />
                  <p className="text-slate-700">No listings from this host yet.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="bg-white rounded-2xl border border-teal-900/15">
              {agency.totalReviews === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Star className="w-10 h-10 text-marigold-500 mb-3" aria-hidden="true" />
                  <p className="text-slate-700">No reviews yet.</p>
                </div>
              ) : (
                <div className="p-6">
                  <div className="flex items-center gap-4 p-4 bg-teal-50 rounded-xl w-fit">
                    <div className="text-center">
                      <div className="font-display text-4xl font-extrabold text-teal-900">{agency.rating.toFixed(1)}</div>
                      <StarRating rating={agency.rating} size="md" />
                      <div className="text-xs text-slate-700 mt-1">
                        {agency.totalReviews} {agency.totalReviews === 1 ? 'review' : 'reviews'}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 mt-4">
                    Written reviews are shown on each listing page.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-teal-900/15 p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-teal-900">About {agency.name}</h2>
                {agency.description ? (
                  <p className="text-slate-800 leading-relaxed whitespace-pre-line max-w-[70ch]">{agency.description}</p>
                ) : (
                  <p className="text-slate-700 text-sm">No description provided.</p>
                )}
                {agency.address && (
                  <div className="flex items-start gap-2.5 pt-3 border-t border-slate-200">
                    <MapPin className="w-4 h-4 text-slate-600 mt-0.5 flex-shrink-0" aria-hidden="true" />
                    <span className="text-sm text-slate-800">{agency.address}</span>
                  </div>
                )}
                <div className="text-xs text-slate-700 pt-3 border-t border-slate-200">
                  Member since {formatDate(agency.createdAt)}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-teal-900/15 p-6 space-y-3">
                <h2 className="font-display text-xl font-bold text-teal-900">Contact</h2>
                {agency.email && (
                  <a href={`mailto:${agency.email}`} className={contactRow}>
                    <span className={iconBox}><Mail className="w-4 h-4 text-teal-700" aria-hidden="true" /></span>
                    <span className="truncate">{agency.email}</span>
                  </a>
                )}
                {agency.phone && (
                  <a href={`tel:${agency.phone}`} className={contactRow}>
                    <span className={iconBox}><Phone className="w-4 h-4 text-teal-700" aria-hidden="true" /></span>
                    <span>{agency.phone}</span>
                  </a>
                )}
                {agency.website && (
                  <a href={agency.website} target="_blank" rel="noopener noreferrer" className={contactRow}>
                    <span className={iconBox}><Globe className="w-4 h-4 text-teal-700" aria-hidden="true" /></span>
                    <span className="truncate">{agency.website.replace(/^https?:\/\//, '')}</span>
                  </a>
                )}
                {!agency.email && !agency.phone && !agency.website && (
                  <p className="text-slate-700 text-sm">No contact information provided.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
