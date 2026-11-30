import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { BookingCard } from '@/components/booking/BookingCard'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Input } from '@/components/ui/Input'
import { getBookings, updateBookingStatus } from '@/api/booking.api'
import type { Booking } from '@/types'
import { BookingStatus } from '@/types'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/components/admin/PageHeader'

const TABS = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'In progress', value: 'IN_PROGRESS' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
] as const

type TabValue = (typeof TABS)[number]['value']

export default function Bookings() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabValue>('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)

  const [cancelTarget, setCancelTarget] = useState<number | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const pagination = usePagination(10)

  const { data, loading, execute } = useApi<{ data: Booking[]; meta: { total: number } }>(
    () =>
      getBookings({
        page: pagination.page,
        limit: pagination.limit,
        ...(activeTab ? { status: activeTab } : {}),
      }),
    { immediate: true, deps: [pagination.page, pagination.limit, activeTab] }
  )

  useEffect(() => {
    if (data?.meta?.total !== undefined) {
      pagination.setTotal(data.meta.total)
    }
  }, [data?.meta?.total])

  // Reset to first page when tab or search changes
  useEffect(() => {
    pagination.reset()
  }, [activeTab, debouncedSearch])

  const bookings: Booking[] = data?.data ?? []

  const filtered = debouncedSearch
    ? bookings.filter(
        (b) =>
          b.bookingNumber.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          (b.service?.title ?? '').toLowerCase().includes(debouncedSearch.toLowerCase())
      )
    : bookings

  const handleView = useCallback(
    (id: number) => navigate(`/dashboard/bookings/${id}`),
    [navigate]
  )

  const handleCancelConfirm = useCallback(async () => {
    if (cancelTarget === null) return
    setCancelling(true)
    try {
      await updateBookingStatus(cancelTarget, 'CANCELLED')
      setCancelTarget(null)
      execute()
    } finally {
      setCancelling(false)
    }
  }, [cancelTarget, execute])

  return (
    <div className="space-y-6">
      <PageHeader title="My bookings" description="Track every stay and trip you have booked" />

      {/* Tabs */}
      <div role="group" aria-label="Filter by status" className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200 scrollbar-none">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            aria-pressed={activeTab === tab.value}
            className={cn(
              'px-4 min-h-11 text-sm font-bold rounded-t-lg whitespace-nowrap transition-colors duration-150',
              activeTab === tab.value
                ? 'bg-teal-900 text-white'
                : 'text-slate-700 hover:text-teal-900 hover:bg-teal-50'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search bar */}
      <div className="max-w-sm">
        <Input
          label="Search bookings"
          placeholder="Booking number or listing name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      {/* Booking list */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse motion-reduce:animate-none" aria-hidden="true">
              <div className="flex gap-4">
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-2/5" />
                  <div className="h-3 bg-slate-100 rounded w-1/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                </div>
                <div className="space-y-2">
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                  <div className="h-5 w-16 bg-slate-100 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center" role="status">
          <Search className="w-10 h-10 text-teal-600 mx-auto mb-3" aria-hidden="true" />
          <p className="font-display text-lg font-bold text-slate-900">No bookings found</p>
          <p className="text-slate-600 text-sm mt-1">
            {debouncedSearch
              ? 'Try a different search term.'
              : activeTab
              ? 'No bookings with this status yet.'
              : 'You have not booked anything yet. Browse listings to get started.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onView={handleView}
              onCancel={(id) => setCancelTarget(id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-slate-700" aria-live="polite">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={pagination.prevPage}
              disabled={!pagination.hasPrev}
              className="px-4 min-h-11 rounded-xl border border-slate-300 bg-white text-sm font-bold text-teal-900 hover:bg-teal-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <button
              onClick={pagination.nextPage}
              disabled={!pagination.hasNext}
              className="px-4 min-h-11 rounded-xl border border-slate-300 bg-white text-sm font-bold text-teal-900 hover:bg-teal-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Cancel confirm dialog */}
      <ConfirmDialog
        open={cancelTarget !== null}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelConfirm}
        title="Cancel booking"
        description="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Cancel booking"
        isLoading={cancelling}
        variant="danger"
      />
    </div>
  )
}
