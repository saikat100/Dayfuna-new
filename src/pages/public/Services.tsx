import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { getServices } from '@/api/service.api'
import { getCategories } from '@/api/category.api'
import { ServiceCard } from '@/components/service/ServiceCard'
import { ServiceFilter } from '@/components/service/ServiceFilter'
import { Button } from '@/components/ui/Button'
import { PageBand } from '@/components/common/PageBand'
import { filtersFromParams, paramsFromFilters, type ListingFilters as FilterState } from '@/lib/listingFilters'
import type { Service, ServiceCategory } from '@/types'

// ─── Skeleton Card ────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-teal-100/70 h-80 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-marigold-100 ring-2 ring-marigold-300 flex items-center justify-center mb-5">
        <LayoutGrid className="w-8 h-8 text-teal-700" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-bold text-teal-900 mb-2">No listings match</h2>
      <p className="text-slate-700 text-sm mb-6 max-w-xs">
        Nothing matches your search yet. Try a different keyword or clear the filters.
      </p>
      <Button variant="outline" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  )
}

// ─── Pagination ────────────────────────────────────────────────────────────────

function Pagination({
  page,
  totalPages,
  onPage,
}: {
  page: number
  totalPages: number
  onPage: (p: number) => void
}) {
  if (totalPages <= 1) return null

  const pages: (number | '...')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3) pages.push('...')
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
    if (page < totalPages - 2) pages.push('...')
    pages.push(totalPages)
  }

  const btn =
    'w-11 h-11 rounded-xl flex items-center justify-center border border-slate-300 bg-white text-slate-800 hover:bg-teal-50 disabled:opacity-40 disabled:cursor-not-allowed'

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5 mt-10">
      <button onClick={() => onPage(page - 1)} disabled={page === 1} className={btn} aria-label="Previous page">
        <ChevronLeft className="w-4 h-4" />
      </button>
      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="w-8 h-11 flex items-center justify-center text-slate-600 text-sm" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPage(p as number)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={`w-11 h-11 rounded-xl text-sm font-bold ${
              p === page
                ? 'bg-marigold-400 text-teal-950 border border-marigold-600/60'
                : 'border border-slate-300 bg-white text-slate-800 hover:bg-teal-50'
            }`}
          >
            {p}
          </button>
        )
      )}
      <button onClick={() => onPage(page + 1)} disabled={page === totalPages} className={btn} aria-label="Next page">
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  )
}

// ─── Sort Options ─────────────────────────────────────────────────────────────

// Maps the UI's combined sort choice to the API's separate sortBy/sortOrder params.
const SORT_API_MAP: Record<string, { sortBy?: string; sortOrder?: string }> = {
  latest: {},
  price_asc: { sortBy: 'price', sortOrder: 'asc' },
  price_desc: { sortBy: 'price', sortOrder: 'desc' },
  rating: { sortBy: 'rating', sortOrder: 'desc' },
}

const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
]

// ─── Component ─────────────────────────────────────────────────────────────────

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [filters, setFilters] = useState<FilterState>(() => filtersFromParams(searchParams))
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '')
  const [page, setPage] = useState(Number(searchParams.get('page') ?? '1'))

  const debouncedSearch = useDebounce(searchInput, 500)

  // Tracks the query string our own "write" effect last produced, so the
  // "sync" effect below can tell its own writes apart from external
  // navigation (e.g. clicking a category link while already on this page).
  const lastWrittenSearch = useRef<string | null>(null)

  // Sync URL when filters/search/page change
  useEffect(() => {
    const params: Record<string, string> = paramsFromFilters(filters)
    if (debouncedSearch) params.search = debouncedSearch
    if (page > 1) params.page = String(page)
    lastWrittenSearch.current = new URLSearchParams(params).toString()
    setSearchParams(params, { replace: true })
  }, [debouncedSearch, filters, page])

  // Re-sync local state when the URL changes from outside this component
  // (e.g. navigating here again via a Link while already on /services),
  // since React Router doesn't remount the component for a query-only change.
  useEffect(() => {
    if (searchParams.toString() === lastWrittenSearch.current) return
    setFilters(filtersFromParams(searchParams))
    setSearchInput(searchParams.get('search') ?? '')
    setPage(Number(searchParams.get('page') ?? '1'))
  }, [searchParams])

  // Reset page when filters/search change
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, filters])

  const queryParams = {
    page,
    limit: 12,
    search: debouncedSearch || undefined,
    categoryId: filters.categoryId,
    propertyType: filters.propertyType,
    city: filters.city,
    minGuests: filters.minGuests,
    bedrooms: filters.bedrooms,
    amenities: filters.amenities,
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    rating: filters.rating,
    ...(SORT_API_MAP[filters.sortBy ?? 'latest'] ?? {}),
  }

  const fetchServices = useCallback(
    () => getServices(queryParams),
    [page, debouncedSearch, JSON.stringify(filters)]
  )

  const { data: servicesData, loading: servicesLoading } = useApi<{ data: Service[]; meta: any }>(
    fetchServices,
    { immediate: true, deps: [page, debouncedSearch, JSON.stringify(filters)] }
  )

  const { data: categoriesData } = useApi<ServiceCategory[]>(getCategories, { immediate: true })

  const services: Service[] = servicesData?.data ?? []
  const meta = servicesData?.meta ?? { total: 0, page: 1, limit: 12, totalPages: 1 }
  const categories: ServiceCategory[] = Array.isArray(categoriesData) ? categoriesData : []

  const handleFiltersChange = (next: FilterState) => setFilters(next)
  const handleReset = () => {
    setFilters({ sortBy: 'latest' })
    setSearchInput('')
    setPage(1)
  }

  return (
    <div className="bg-paper">
      <PageBand
        title="Stays and trips"
        description={
          <span role="status" aria-live="polite">
            {servicesLoading ? 'Loading listings...' : `${meta.total} ${meta.total === 1 ? 'listing' : 'listings'} available`}
          </span>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-7">
          <div className="lg:w-72 lg:flex-shrink-0">
            <ServiceFilter
              filters={filters}
              categories={categories}
              onChange={handleFiltersChange}
              onReset={handleReset}
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
              <div className="relative flex-1">
                <label htmlFor="listing-search" className="sr-only">Search listings</label>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" aria-hidden="true" />
                <input
                  id="listing-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search apartments, houses, hotels, trips..."
                  className="w-full min-h-11 pl-9 pr-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                />
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="listing-sort" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                  <span>Sort</span>
                </label>
                <select
                  id="listing-sort"
                  value={filters.sortBy ?? 'latest'}
                  onChange={(e) => setFilters((f) => ({ ...f, sortBy: e.target.value }))}
                  className="min-h-11 flex-1 border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {servicesLoading ? (
                Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              ) : services.length > 0 ? (
                services.map((s, i) => (
                  <ServiceCard
                    key={s.id}
                    service={s}
                    paint={(['marigold', 'magenta', 'parrot', 'teal'] as const)[i % 4]}
                    dates={{ checkIn: filters.checkIn, checkOut: filters.checkOut, guests: filters.minGuests }}
                  />
                ))
              ) : (
                <EmptyState onClear={handleReset} />
              )}
            </div>

            {!servicesLoading && <Pagination page={page} totalPages={meta.totalPages} onPage={setPage} />}
          </div>
        </div>
      </div>
    </div>
  )
}
