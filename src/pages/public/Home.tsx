import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ArrowRight, Compass, CalendarCheck, MessageCircle, Luggage, Star, BookOpen } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getCategories } from '@/api/category.api'
import { getFeaturedServices } from '@/api/service.api'
import { getAgencies } from '@/api/agency.api'
import { getBlogs } from '@/api/blog.api'
import { CategoryCard, motifFor } from '@/components/service/CategoryCard'
import { ServiceCard } from '@/components/service/ServiceCard'
import { AgencyCard } from '@/components/agency/AgencyCard'
import { PaintedFrame } from '@/components/frame/PaintedFrame'
import type { ServiceCategory, Service, Agency } from '@/types'

const STREET_KEYS = ['apartment', 'house', 'hotel', 'travel'] as const
const TILTS = [-2.4, 1.6, -1.2, 2.2]
const LIFTS = ['lg:mt-0', 'lg:mt-6', 'lg:mt-2', 'lg:mt-8']

const STEPS = [
  { title: 'Browse', text: 'Look through listings by category, or search by keyword.', Icon: Compass },
  { title: 'Book', text: 'Send your booking request from the listing page.', Icon: CalendarCheck },
  { title: 'Chat with the host', text: 'Ask questions and settle details in your dashboard messages.', Icon: MessageCircle },
  { title: 'Stay or travel', text: 'Go on your trip or move into your stay.', Icon: Luggage },
  { title: 'Review', text: 'Tell other guests how it went.', Icon: Star },
]

function PlateSkeleton() {
  return <div className="rounded-2xl bg-teal-800 h-64 animate-pulse" />
}

function SkeletonCard() {
  return <div className="rounded-2xl bg-teal-100/70 h-80 animate-pulse" />
}

export default function Home() {
  const navigate = useNavigate()
  const [searchCategory, setSearchCategory] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const { data: categoriesData, loading: categoriesLoading } = useApi<ServiceCategory[]>(getCategories, { immediate: true })
  const { data: featuredData, loading: featuredLoading } = useApi<Service[]>(getFeaturedServices, { immediate: true })
  const { data: agenciesData, loading: agenciesLoading } = useApi<{ data: Agency[]; meta: any }>(() => getAgencies({ limit: 6 }), { immediate: true })
  const { data: blogData } = useApi<any>(() => getBlogs({ limit: 3 }), { immediate: true })

  const categories: ServiceCategory[] = Array.isArray(categoriesData) ? categoriesData : []
  const featuredServices: Service[] = Array.isArray(featuredData) ? featuredData : []
  const agencies: Agency[] = agenciesData?.data?.length ? agenciesData.data : []
  const posts: any[] = (Array.isArray(blogData) ? blogData : Array.isArray(blogData?.data) ? blogData.data : []).slice(0, 3)

  // Only the four stay/travel categories, and only those the API actually has.
  const street = STREET_KEYS.map((key) =>
    categories.find((c) => motifFor(c.name, c.slug) === key)
  ).filter((c): c is ServiceCategory => Boolean(c))

  const handleSearch = (e: { preventDefault(): void }) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchCategory) params.set('categoryId', searchCategory)
    if (searchQuery) params.set('search', searchQuery)
    navigate(`/services?${params.toString()}`)
  }

  return (
    <div>
      {/* Hero: full-bleed teal field */}
      <section className="bg-teal-900 text-white pt-28 pb-14 lg:pt-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display font-extrabold text-5xl sm:text-6xl lg:text-[5.5rem] leading-[0.98] tracking-tight max-w-4xl">
            Find your next <span className="text-marigold-400">stay</span> or{' '}
            <span className="text-marigold-400">trip</span>
          </h1>
          <p className="text-teal-100 text-lg sm:text-xl mt-5 max-w-2xl">
            Apartments, houses, hotels and travel packages from hosts and agencies on Dayfuna.
          </p>

          <PaintedFrame
            as="form"
            paint="marigold"
            tilt={-0.4}
            swing
            className="mt-8 max-w-3xl"
            bodyClassName="p-4 sm:p-5"
            onSubmit={handleSearch}
            role="search"
            aria-label="Search stays"
          >
            <div className="flex flex-col sm:flex-row gap-3 relative z-[1]">
              <label className="flex-1 min-w-0 flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-xl px-3 focus-within:ring-2 focus-within:ring-teal-600">
                <Search className="w-4 h-4 text-teal-700 flex-shrink-0" />
                <span className="sr-only">Keyword</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search apartment, house, hotel..."
                  className="flex-1 min-w-0 py-3 text-sm text-slate-900 placeholder:text-slate-500 bg-transparent outline-none"
                />
              </label>
              <label className="sm:w-48">
                <span className="sr-only">Category</span>
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="w-full h-full bg-teal-50 border border-teal-200 rounded-xl px-3 py-3 text-sm text-slate-900 font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="">All categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-marigold-400 text-teal-950 font-bold px-6 py-3 rounded-xl border border-marigold-600/60 shadow-[inset_0_1px_0_rgb(255_255_255/0.55)] hover:bg-marigold-300 active:scale-[0.97] transition-all flex-shrink-0"
              >
                Search stays
              </button>
            </div>
          </PaintedFrame>

          {/* The street of category plates */}
          <div className="mt-12">
            <div className="h-1.5 rounded-full bg-teal-700" aria-hidden="true" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-7 -mt-0.5 px-1">
              {categoriesLoading
                ? Array.from({ length: 4 }).map((_, i) => <PlateSkeleton key={i} />)
                : street.length > 0
                  ? street.map((cat, i) => (
                      <div key={cat.id} className={`pt-5 ${LIFTS[i % 4]}`}>
                        <CategoryCard category={cat} tilt={TILTS[i % 4]} swing delay={i * 140} />
                      </div>
                    ))
                  : (
                    <div className="col-span-full pt-6">
                      <Link to="/services" className="inline-flex items-center gap-2 bg-marigold-400 text-teal-950 font-bold px-6 py-3 rounded-xl">
                        Browse all listings <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
            </div>
          </div>
        </div>
      </section>
      <div className="bunting bg-paper" aria-hidden="true" style={{ backgroundColor: 'var(--color-teal-900)' }} />

      {/* Featured listings */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-teal-900">Featured listings</h2>
              <p className="text-slate-700 text-lg mt-2">Picked from the listings on Dayfuna right now.</p>
            </div>
            <Link
              to="/services"
              className="hidden sm:inline-flex items-center gap-1.5 text-teal-800 font-bold hover:text-teal-950 underline underline-offset-4 decoration-marigold-500 decoration-2"
            >
              See all listings <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : featuredServices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {featuredServices.slice(0, 5).map((service, i) => (
                <div key={service.id} className={i === 0 ? 'sm:col-span-2 lg:col-span-2' : ''}>
                  <ServiceCard service={service} wide={i === 0} paint={i % 3 === 0 ? 'marigold' : i % 3 === 1 ? 'magenta' : 'parrot'} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-700">
              No featured listings yet.{' '}
              <Link to="/services" className="font-bold text-teal-800 underline underline-offset-4">Browse all listings</Link>
            </p>
          )}

          <Link to="/services" className="sm:hidden mt-8 inline-flex items-center gap-1.5 text-teal-800 font-bold underline underline-offset-4 decoration-marigold-500 decoration-2">
            See all listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* How it works: a staircase, not a card grid */}
      <section className="py-20 bg-teal-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1fr_2fr] gap-10">
          <div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-marigold-400 leading-tight">How booking works</h2>
            <p className="text-teal-100 mt-4 max-w-sm">From the first search to the review you leave afterwards.</p>
          </div>
          <ol className="flex flex-col gap-6">
            {STEPS.map(({ title, text, Icon }, i) => (
              <li key={title} className="flex items-start gap-4" style={{ marginLeft: `min(${i * 2.5}rem, 10vw)` }}>
                <span className="w-12 h-12 rounded-full bg-marigold-400 text-teal-950 flex items-center justify-center flex-shrink-0 ring-4 ring-teal-700">
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold text-white">{title}</h3>
                  <p className="text-teal-100">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Hosts and agencies, real data only */}
      {(agenciesLoading || agencies.length > 0) && (
        <section className="py-20 bg-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-4xl md:text-5xl font-extrabold text-teal-900">Hosts and agencies</h2>
                <p className="text-slate-700 text-lg mt-2">Meet the people behind the listings.</p>
              </div>
              <Link to="/agencies" className="hidden sm:inline-flex items-center gap-1.5 text-teal-800 font-bold underline underline-offset-4 decoration-marigold-500 decoration-2">
                All agencies <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {agenciesLoading
                ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
                : agencies.slice(0, 6).map((agency, i) => (
                    <div key={agency.id} className={i % 3 === 1 ? 'lg:mt-8' : ''}>
                      <AgencyCard agency={agency} paint={i % 2 ? 'magenta' : 'teal'} />
                    </div>
                  ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog, real posts only */}
      {posts.length > 0 && (
        <section className="pb-20 bg-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-teal-900">From the blog</h2>
              <Link to="/blog" className="inline-flex items-center gap-1.5 text-teal-800 font-bold underline underline-offset-4 decoration-marigold-500 decoration-2">
                All posts <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <ul className="divide-y divide-teal-900/15 border-y border-teal-900/15">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link to={`/blog/${post.slug}`} className="flex items-center gap-4 py-4 group">
                    <BookOpen className="w-5 h-5 text-magenta-600 flex-shrink-0" />
                    <span className="flex-1 min-w-0">
                      <span className="block font-display text-xl font-bold text-slate-900 group-hover:text-teal-700 truncate">{post.title}</span>
                      {post.excerpt && <span className="block text-sm text-slate-700 line-clamp-1">{post.excerpt}</span>}
                    </span>
                    <ArrowRight className="w-4 h-4 text-teal-700 flex-shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Closing call */}
      <section className="bg-magenta-700 py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <PaintedFrame tilt={-0.8} paint="marigold" bodyClassName="p-8 sm:p-10">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-teal-900">Hosting stays or trips?</h2>
            <p className="text-slate-700 mt-3 max-w-md mx-auto">Create an agency account to list your apartments, houses, hotels or travel packages.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6 relative z-[1]">
              <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-marigold-400 text-teal-950 font-bold px-7 py-3 rounded-xl border border-marigold-600/60 hover:bg-marigold-300">
                List with Dayfuna <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/services" className="inline-flex items-center justify-center gap-2 text-teal-800 font-bold px-7 py-3 rounded-xl border-2 border-teal-600/40 hover:bg-teal-50">
                Browse listings
              </Link>
            </div>
          </PaintedFrame>
        </div>
      </section>
    </div>
  )
}
