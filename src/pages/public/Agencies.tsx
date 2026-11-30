import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, ChevronLeft, ChevronRight, Building2, X } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { getAgencies, type PaginatedAgencies } from '@/api/agency.api'
import { AgencyCard } from '@/components/agency/AgencyCard'
import { Button } from '@/components/ui/Button'
import { PageBand } from '@/components/common/PageBand'
import type { Agency } from '@/types'

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-marigold-100 ring-2 ring-marigold-300 flex items-center justify-center mb-5">
        <Building2 className="w-8 h-8 text-teal-700" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-bold text-teal-900 mb-2">No hosts found</h2>
      <p className="text-slate-700 text-sm mb-6 max-w-xs">
        No hosts or agencies match your search. Try different keywords or clear the filters.
      </p>
      <Button variant="outline" onClick={onClear}>
        Clear search
      </Button>
    </div>
  )
}

function SkeletonAgencyCard() {
  return <div className="rounded-2xl bg-teal-100/70 h-72 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
}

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
  const btn =
    'w-11 h-11 rounded-xl flex items-center justify-center border border-slate-300 bg-white text-slate-800 hover:bg-teal-50 disabled:opacity-40 disabled:cursor-not-allowed'
  const items = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
    .reduce<(number | '...')[]>((acc, p, i, arr) => {
      if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push('...')
      acc.push(p)
      return acc
    }, [])
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5 mt-10">
      <button onClick={() => onPage(page - 1)} disabled={page === 1} className={btn} aria-label="Previous page">
        <ChevronLeft className="w-4 h-4" />
      </button>
      {items.map((p, i) =>
        p === '...' ? (
          <span key={`e-${i}`} className="w-8 h-11 flex items-center justify-center text-slate-600 text-sm" aria-hidden="true">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPage(p as number)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={`w-11 h-11 rounded-xl text-sm font-bold ${
              p === page ? 'bg-marigold-400 text-teal-950 border border-marigold-600/60' : 'border border-slate-300 bg-white text-slate-800 hover:bg-teal-50'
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

// ─── Component ─────────────────────────────────────────────────────────────────

export default function Agencies() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '')
  const [cityFilter, setCityFilter] = useState(searchParams.get('city') ?? '')
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verified') === 'true')
  const [page, setPage] = useState(Number(searchParams.get('page') ?? '1'))

  const debouncedSearch = useDebounce(searchInput, 500)

  useEffect(() => {
    const params: Record<string, string> = {}
    if (debouncedSearch) params.search = debouncedSearch
    if (cityFilter) params.city = cityFilter
    if (verifiedOnly) params.verified = 'true'
    if (page > 1) params.page = String(page)
    setSearchParams(params, { replace: true })
  }, [debouncedSearch, cityFilter, verifiedOnly, page])

  useEffect(() => { setPage(1) }, [debouncedSearch, cityFilter, verifiedOnly])

  const fetchAgencies = useCallback(
    () => getAgencies({
      page,
      limit: 12,
      search: debouncedSearch || undefined,
      city: cityFilter || undefined,
      isVerified: verifiedOnly || undefined,
    }),
    [page, debouncedSearch, cityFilter, verifiedOnly]
  )

  const { data: agenciesData, loading } = useApi<PaginatedAgencies>(
    fetchAgencies,
    { immediate: true, deps: [page, debouncedSearch, cityFilter, verifiedOnly] }
  )

  const agencies: Agency[] = agenciesData?.data ?? []
  const meta = agenciesData?.meta ?? { total: 0, page: 1, limit: 12, totalPages: 1 }

  const hasFilters = !!(debouncedSearch || cityFilter || verifiedOnly)

  const handleClear = () => {
    setSearchInput('')
    setCityFilter('')
    setVerifiedOnly(false)
    setPage(1)
  }

  return (
    <div className="bg-paper">
      <PageBand
        title="Hosts and agencies"
        description={
          <span role="status" aria-live="polite">
            {loading ? 'Loading...' : `${meta.total} ${meta.total === 1 ? 'host or agency' : 'hosts and agencies'}`}
          </span>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <label htmlFor="agency-search" className="sr-only">Search hosts and agencies</label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" aria-hidden="true" />
            <input
              id="agency-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name..."
              className="w-full min-h-11 px-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 pl-9"
            />
          </div>

          <div className="sm:w-48">
            <label htmlFor="agency-city" className="sr-only">City</label>
            <input
              id="agency-city"
              type="text"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              placeholder="City"
              className="w-full min-h-11 px-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          <label className="inline-flex items-center gap-3 px-4 min-h-11 bg-white border border-slate-300 rounded-xl cursor-pointer hover:bg-teal-50 text-sm font-semibold text-slate-800 flex-shrink-0">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="w-5 h-5 accent-teal-700"
            />
            Verified only
          </label>

          {hasFilters && (
            <Button variant="outline" size="md" onClick={handleClear} leftIcon={<X className="w-4 h-4" />} className="flex-shrink-0 min-h-11">
              Clear
            </Button>
          )}
        </div>

        {hasFilters && (
          <div className="flex flex-wrap gap-2 mb-6">
            {debouncedSearch && (
              <span className="inline-flex items-center gap-1 bg-teal-100 text-teal-900 rounded-full pl-3 pr-1 py-1 text-xs font-semibold">
                Search: "{debouncedSearch}"
                <button onClick={() => setSearchInput('')} aria-label="Remove filter" className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-teal-200">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {cityFilter && (
              <span className="inline-flex items-center gap-1 bg-teal-100 text-teal-900 rounded-full pl-3 pr-1 py-1 text-xs font-semibold">
                City: {cityFilter}
                <button onClick={() => setCityFilter('')} aria-label="Remove filter" className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-teal-200">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {verifiedOnly && (
              <span className="inline-flex items-center gap-1 bg-teal-100 text-teal-900 rounded-full pl-3 pr-1 py-1 text-xs font-semibold">
                Verified only
                <button onClick={() => setVerifiedOnly(false)} aria-label="Remove filter" className="w-8 h-8 inline-flex items-center justify-center rounded-full hover:bg-teal-200">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonAgencyCard key={i} />)
            : agencies.length > 0
            ? agencies.map((agency, i) => (
                <AgencyCard key={agency.id} agency={agency} paint={(['teal', 'magenta', 'parrot', 'marigold'] as const)[i % 4]} />
              ))
            : <EmptyState onClear={handleClear} />}
        </div>

        {!loading && <Pagination page={page} totalPages={meta.totalPages} onPage={setPage} />}
      </div>
    </div>
  )
}
