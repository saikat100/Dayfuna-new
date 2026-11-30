import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { AlertCircle, Minus, Plus, X } from 'lucide-react'
import { DateRangePicker } from '@/components/calendar/DateRangePicker'
import { Button } from '@/components/ui/Button'
import { cn, formatCurrency } from '@/lib/utils'
import { plural, priceUnitLabel } from '@/lib/stay'
import type { BookingForm } from './useBookingForm'

function Stepper({ b }: { b: BookingForm }) {
  const btn =
    'w-11 h-11 rounded-full border border-slate-300 bg-white text-slate-900 flex items-center justify-center hover:bg-teal-50 disabled:opacity-35 disabled:pointer-events-none'
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2">
      <div>
        <p id="guests-label" className="text-sm font-bold text-slate-800 leading-tight">Guests</p>
        <p className="text-xs text-slate-600">
          {b.service.maxGuests ? `Up to ${plural(b.service.maxGuests, 'guest')}` : 'How many are coming'}
        </p>
      </div>
      <div className="flex items-center gap-3" role="group" aria-labelledby="guests-label">
        <button type="button" className={btn} onClick={() => b.setGuests(b.guests - 1)} disabled={b.guests <= 1} aria-label="One fewer guest">
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <span className="w-6 text-center font-display text-lg font-extrabold text-teal-900" aria-live="polite" aria-atomic="true">
          {b.guests}
        </span>
        <button type="button" className={btn} onClick={() => b.setGuests(b.guests + 1)} disabled={b.guests >= b.maxGuests} aria-label="One more guest">
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-3', strong && 'pt-3 mt-1 border-t border-slate-300')}>
      <dt className={cn('text-sm', strong ? 'font-extrabold text-teal-900' : 'text-slate-700')}>{label}</dt>
      <dd className={cn('text-right', strong ? 'font-display text-xl font-extrabold text-teal-900' : 'text-sm font-semibold text-slate-900')}>{value}</dd>
    </div>
  )
}

/** The fields and price breakdown. Used in the desktop plate and in the phone sheet. */
export function BookingPanel({ b }: { b: BookingForm }) {
  const { service } = b
  const cur = service.currency

  return (
    <div className="space-y-4 relative z-[1]">
      <div>
        <p className="font-display text-3xl font-extrabold text-teal-900 leading-none">
          {formatCurrency(Number(service.price), cur)}
          <span className="font-sans text-sm font-semibold text-slate-700 ml-2">{priceUnitLabel(service.priceType)}</span>
        </p>
      </div>

      {b.kind === 'stay' && (
        <>
          <div>
            <DateRangePicker
              checkIn={b.checkIn}
              checkOut={b.checkOut}
              onChange={b.setDates}
              unavailable={b.unavailable}
              minNights={b.minNights}
              maxNights={b.maxNights}
              title="Choose your dates"
              invalid={!!b.problem}
            />
            {b.minNights > 1 && !b.checkIn && (
              <p className="text-xs text-slate-700 mt-1.5">Minimum stay: {plural(b.minNights, 'night')}.</p>
            )}
          </div>
          <Stepper b={b} />
        </>
      )}

      {b.kind === 'package' && (
        <>
          <Stepper b={b} />
          <div>
            <label htmlFor="start-date" className="block text-sm font-bold text-slate-800 mb-1.5">
              Preferred start date <span className="font-normal text-slate-600">(optional)</span>
            </label>
            <input
              id="start-date"
              type="date"
              min={b.today}
              value={b.startDate}
              onChange={(e) => b.setStartDate(e.target.value)}
              className="w-full min-h-11 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <p className="text-xs text-slate-600 mt-1">The host confirms the date with you.</p>
          </div>
        </>
      )}

      {b.problem && (
        <p role="alert" className="flex items-start gap-2 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
          {b.problem}
        </p>
      )}

      {/* Price breakdown */}
      {b.kind === 'stay' && b.stayQuote && !b.problem && (
        <dl className="space-y-1.5" aria-label="Price breakdown">
          <Row
            label={`${formatCurrency(b.stayQuote.nightly, cur)} × ${plural(b.stayQuote.nights, 'night')}`}
            value={formatCurrency(b.stayQuote.subtotal, cur)}
          />
          {b.stayQuote.cleaning > 0 && <Row label="Cleaning fee" value={formatCurrency(b.stayQuote.cleaning, cur)} />}
          <Row label="Total" value={formatCurrency(b.stayQuote.total, cur)} strong />
        </dl>
      )}

      {b.kind === 'package' && service.priceType === 'PER_PERSON' && (
        <dl className="space-y-1.5" aria-label="Price breakdown">
          <Row label={`${formatCurrency(Number(service.price), cur)} × ${plural(b.guests, 'person', 'people')}`} value={formatCurrency(b.packageTotal, cur)} />
          <Row label="Total" value={formatCurrency(b.packageTotal, cur)} strong />
        </dl>
      )}

      <div>
        <label htmlFor="booking-notes" className="block text-sm font-bold text-slate-800 mb-1.5">
          Note for the host <span className="font-normal text-slate-600">(optional)</span>
        </label>
        <textarea
          id="booking-notes"
          value={b.notes}
          onChange={(e) => b.setNotes(e.target.value)}
          rows={2}
          maxLength={1000}
          placeholder="Arrival time, questions, anything the host should know"
          className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 resize-none"
        />
      </div>

      {b.error && (
        <p role="alert" className="flex items-start gap-2 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" aria-hidden="true" />
          {b.error}
        </p>
      )}

      {b.notGuest && (
        <p role="status" className="text-sm text-slate-800 bg-marigold-50 border border-marigold-300 rounded-lg px-3 py-2">
          Hosts and admins cannot book. Sign in with a guest account to request this {b.kind === 'package' ? 'trip' : 'stay'}.
        </p>
      )}

      <Button className="w-full" size="xl" onClick={b.submit} isLoading={b.submitting} disabled={b.submitting || b.notGuest}>
        Request to book
      </Button>

      <p className="text-xs text-slate-700 text-center leading-relaxed">
        Sending a request does not charge you. The host reviews it and confirms.
        {!b.isAuthenticated && (
          <>
            {' '}You will be asked to{' '}
            <Link to="/login" className="text-teal-800 underline underline-offset-2 font-bold">sign in</Link>{' '}
            first, and your dates are kept.
          </>
        )}
      </p>
    </div>
  )
}

/** Phone only: a bar at the bottom of the screen that opens the booking sheet. */
export function MobileBookBar({ b, onOpen }: { b: BookingForm; onOpen: () => void }) {
  const { service } = b
  const cur = service.currency
  const total = b.kind === 'stay' ? b.stayQuote?.total : b.kind === 'package' && service.priceType === 'PER_PERSON' ? b.packageTotal : null
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t-4 border-marigold-400 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-display text-xl font-extrabold text-teal-900 leading-none">
          {total && (b.kind === 'package' || b.nights > 0) ? formatCurrency(total, cur) : formatCurrency(Number(service.price), cur)}
        </p>
        <p className="text-xs text-slate-700 mt-1 truncate">
          {total && b.kind === 'stay' && b.nights > 0
            ? `total for ${plural(b.nights, 'night')}`
            : total && b.kind === 'package'
              ? `total for ${plural(b.guests, 'person', 'people')}`
              : priceUnitLabel(service.priceType)}
        </p>
      </div>
      <Button size="xl" onClick={onOpen} className="flex-shrink-0">
        {b.kind === 'stay' && !b.checkIn ? 'Check dates' : 'Request to book'}
      </Button>
    </div>
  )
}

/** Phone only: the booking panel in a bottom sheet. */
export function BookSheet({ open, onClose, b }: { open: boolean; onClose: () => void; b: BookingForm }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => { document.body.style.overflow = prev }
  }, [open])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end" role="presentation">
      <div className="absolute inset-0 bg-teal-950/60" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Book this place"
        onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}
        className="relative w-full max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl ring-2 ring-marigold-400 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] focus:outline-none"
      >
        <div className="flex justify-end mb-1">
          <button type="button" onClick={onClose} aria-label="Close booking" className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <BookingPanel b={b} />
      </div>
    </div>,
    document.body
  )
}
