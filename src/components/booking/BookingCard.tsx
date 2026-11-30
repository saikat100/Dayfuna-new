import { Eye, XCircle, Calendar, Building2, Hash } from 'lucide-react'
import type { Booking } from '@/types'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDate } from '@/lib/utils'
import { StayLine } from './StaySummary'
import { locationLine } from '@/lib/stay'

interface BookingCardProps {
  booking: Booking
  onCancel?: (id: number) => void
  onView?: (id: number) => void
}

export function BookingCard({ booking, onCancel, onView }: BookingCardProps) {
  const { id, service, agency, bookingNumber, status, totalAmount, currency, scheduledDate } = booking

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex flex-col sm:flex-row sm:items-start gap-4">
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <h3 className="font-display text-lg font-bold text-slate-900 leading-tight line-clamp-2">
          {service?.title ?? 'Listing unavailable'}
        </h3>
        <div className="flex items-center gap-1.5 text-sm text-slate-600">
          <Building2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span className="sr-only">Host: </span>
          <span className="truncate">{agency?.name ?? 'Host unavailable'}</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-slate-600">
          <Hash className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span className="sr-only">Booking number: </span>
          <span className="font-mono tracking-wide">{bookingNumber}</span>
        </div>
        {service && locationLine(service) && (
          <p className="text-sm text-slate-700">{locationLine(service)}</p>
        )}
        {booking.checkIn && booking.checkOut && (
          <StayLine booking={booking} className="text-sm font-semibold text-slate-900" />
        )}
        {!booking.checkIn && booking.guests ? <StayLine booking={booking} className="text-sm text-slate-700" /> : null}
        {scheduledDate && !booking.checkIn && (
          <div className="flex items-center gap-1.5 text-sm text-slate-600">
            <Calendar className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span className="sr-only">Scheduled: </span>
            <span>{formatDate(scheduledDate)}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col items-start sm:items-end gap-3 flex-shrink-0">
        <StatusBadge status={status} />
        <p className="font-display text-xl font-extrabold text-teal-800">{formatCurrency(totalAmount, currency)}</p>
        <div className="flex flex-wrap items-center gap-2">
          {status === 'PENDING' && onCancel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCancel(id)}
              className="min-h-11 text-red-700 hover:text-red-800 hover:bg-red-50"
              leftIcon={<XCircle className="w-4 h-4" />}
            >
              Cancel
            </Button>
          )}
          {onView && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(id)}
              className="min-h-11"
              leftIcon={<Eye className="w-4 h-4" />}
            >
              View details
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
