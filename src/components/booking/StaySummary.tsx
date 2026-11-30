import { CalendarDays, Users } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { formatClock, formatDay, formatDayShort, num, plural } from '@/lib/stay'
import type { Booking } from '@/types'

export function hasStayDates(b: Pick<Booking, 'checkIn' | 'checkOut'>): boolean {
  return !!b.checkIn && !!b.checkOut
}

/** "12 Dec to 15 Dec 2026, 3 nights, 2 guests" for lists and cards. */
export function StayLine({ booking, className }: { booking: Booking; className?: string }) {
  const { checkIn, checkOut, nights, guests } = booking
  if (!checkIn || !checkOut) {
    return guests ? (
      <span className={className}>
        <Users className="inline w-4 h-4 mr-1.5 align-text-bottom" aria-hidden="true" />
        {plural(guests, 'guest')}
      </span>
    ) : null
  }
  return (
    <span className={className}>
      <CalendarDays className="inline w-4 h-4 mr-1.5 align-text-bottom flex-shrink-0" aria-hidden="true" />
      <span className="sr-only">Stay: </span>
      {formatDayShort(checkIn)} to {formatDay(checkOut)}
      {nights ? `, ${plural(nights, 'night')}` : ''}
      {guests ? `, ${plural(guests, 'guest')}` : ''}
    </span>
  )
}

/** Dates, guests and the nights x rate + cleaning = total sum for one booking. */
export function StayDetails({ booking }: { booking: Booking }) {
  const { checkIn, checkOut, nights, guests, nightlyRate, cleaningFee, totalAmount, currency, service } = booking
  const cleaning = num(cleaningFee)
  const rate = num(nightlyRate)
  const isStay = !!checkIn && !!checkOut

  return (
    <div className="space-y-4">
      {isStay && (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <dt className="text-slate-700">Check-in</dt>
            <dd className="font-bold text-slate-900">{formatDay(checkIn, true)}</dd>
            {service?.checkInTime && <dd className="text-xs text-slate-700">from {formatClock(service.checkInTime)}</dd>}
          </div>
          <div>
            <dt className="text-slate-700">Check-out</dt>
            <dd className="font-bold text-slate-900">{formatDay(checkOut, true)}</dd>
            {service?.checkOutTime && <dd className="text-xs text-slate-700">by {formatClock(service.checkOutTime)}</dd>}
          </div>
          <div>
            <dt className="text-slate-700">Nights</dt>
            <dd className="font-bold text-slate-900">{nights ?? ''}</dd>
          </div>
          <div>
            <dt className="text-slate-700">Guests</dt>
            <dd className="font-bold text-slate-900">{guests ?? ''}</dd>
          </div>
        </dl>
      )}
      {!isStay && guests ? (
        <dl className="text-sm">
          <dt className="text-slate-700">Guests</dt>
          <dd className="font-bold text-slate-900">{guests}</dd>
        </dl>
      ) : null}

      <dl className="space-y-1.5 text-sm border-t border-slate-200 pt-3" aria-label="Price breakdown">
        {isStay && nights ? (
          <>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-700">{formatCurrency(rate, currency)} × {plural(nights, 'night')}</dt>
              <dd className="font-semibold text-slate-900">{formatCurrency(rate * nights, currency)}</dd>
            </div>
            {cleaning > 0 && (
              <div className="flex justify-between gap-3">
                <dt className="text-slate-700">Cleaning fee</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(cleaning, currency)}</dd>
              </div>
            )}
          </>
        ) : null}
        <div className="flex justify-between gap-3 pt-1">
          <dt className="font-bold text-slate-900">Total</dt>
          <dd className="font-display text-lg font-extrabold text-teal-900">{formatCurrency(totalAmount, currency)}</dd>
        </div>
      </dl>
    </div>
  )
}
