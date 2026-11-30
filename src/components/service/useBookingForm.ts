import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getServiceAvailability } from '@/api/service.api'
import { useBooking } from '@/hooks/useBooking'
import { useAuth } from '@/context/AuthContext'
import { addDays, isStay, isTravelPackage, nightsBetween, num, plural, quoteStay, todayISO } from '@/lib/stay'
import type { Service, UnavailableRange } from '@/types'

export type BookingKind = 'stay' | 'package' | 'legacy'

/** All the state of the booking plate, shared by the desktop plate, the phone bar and the phone sheet. */
export function useBookingForm(service: Service) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user } = useAuth()
  const { createBooking, loading: submitting, error: serverError, errorStatus } = useBooking()
  const [params, setParams] = useSearchParams()

  const kind: BookingKind = isStay(service) ? 'stay' : isTravelPackage(service) ? 'package' : 'legacy'
  const maxGuests = service.maxGuests ?? (kind === 'package' ? 50 : 1)
  const minNights = service.minNights ?? 1
  const maxNights = service.maxNights ?? null

  const today = todayISO()
  const initialCheckIn = params.get('checkIn')
  const initialCheckOut = params.get('checkOut')
  const validInitial = !!initialCheckIn && !!initialCheckOut && initialCheckIn >= today && initialCheckOut > initialCheckIn

  const [checkIn, setCheckIn] = useState<string | null>(validInitial ? initialCheckIn : null)
  const [checkOut, setCheckOut] = useState<string | null>(validInitial ? initialCheckOut : null)
  const [guests, setGuestsState] = useState(() => {
    const g = Number(params.get('guests'))
    return Number.isInteger(g) && g >= 1 ? Math.min(g, maxGuests) : 1
  })
  const [notes, setNotes] = useState('')
  const [startDate, setStartDate] = useState('')
  const [unavailable, setUnavailable] = useState<UnavailableRange[]>([])
  const [availabilityLoaded, setAvailabilityLoaded] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [conflict, setConflict] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  const loadAvailability = useCallback(async () => {
    if (kind !== 'stay') return
    try {
      const a = await getServiceAvailability(service.id, today, addDays(today, 365))
      setUnavailable(a.unavailable)
    } catch {
      setUnavailable([])
    } finally {
      setAvailabilityLoaded(true)
    }
  }, [kind, service.id, today])

  useEffect(() => {
    loadAvailability()
  }, [loadAvailability])

  // Keep the chosen dates in the address, so a reload or a sign-in round trip keeps them.
  useEffect(() => {
    if (kind === 'legacy') return
    const next = new URLSearchParams(params)
    if (checkIn && checkOut) { next.set('checkIn', checkIn); next.set('checkOut', checkOut) }
    else { next.delete('checkIn'); next.delete('checkOut') }
    if (guests > 1 || params.has('guests')) next.set('guests', String(guests))
    if (next.toString() !== params.toString()) setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkIn, checkOut, guests])

  const setDates = (s: string | null, e: string | null) => {
    setCheckIn(s)
    setCheckOut(e)
    setLocalError(null)
    setConflict(false)
    setDismissed(true)
  }

  const setGuests = (n: number) => setGuestsState(Math.max(1, Math.min(maxGuests, n)))

  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0

  const overlaps = useMemo(() => {
    if (!checkIn || !checkOut) return false
    return unavailable.some((r) => r.startDate < checkOut && r.endDate >= checkIn)
  }, [unavailable, checkIn, checkOut])

  const stayQuote = nights > 0 ? quoteStay(service, nights) : null
  const packageTotal = num(service.price) * guests

  // A message for a chosen range that cannot be booked.
  let problem: string | null = null
  if (kind === 'stay' && checkIn && checkOut) {
    if (nights < minNights) problem = `The minimum stay is ${plural(minNights, 'night')}. Pick a later check-out.`
    else if (maxNights && nights > maxNights) problem = `The maximum stay is ${plural(maxNights, 'night')}. Pick an earlier check-out.`
    else if (overlaps || conflict) problem = 'These dates are no longer available. Choose other dates.'
  }

  const ready = kind === 'stay' ? !!checkIn && !!checkOut && !problem : true
  const notGuest = isAuthenticated && !!user && user.role !== 'USER'

  const error = localError ?? (!problem && !dismissed ? serverError : null)

  const submit = async () => {
    setLocalError(null)
    setDismissed(false)
    if (kind === 'stay' && (!checkIn || !checkOut)) {
      setLocalError('Choose your check-in and check-out dates first.')
      return
    }
    if (problem) return
    if (!isAuthenticated) {
      const next = new URLSearchParams()
      if (checkIn && checkOut) { next.set('checkIn', checkIn); next.set('checkOut', checkOut) }
      if (guests > 1) next.set('guests', String(guests))
      const search = next.toString() ? `?${next.toString()}` : ''
      navigate('/login', { state: { from: { pathname: location.pathname, search } } })
      return
    }
    if (notGuest) return

    const body =
      kind === 'stay'
        ? { serviceId: service.id, checkIn: checkIn!, checkOut: checkOut!, guests, notes: notes.trim() || undefined }
        : kind === 'package'
          ? {
              serviceId: service.id,
              guests,
              notes: notes.trim() || undefined,
              scheduledDate: startDate ? `${startDate}T00:00:00.000Z` : undefined,
            }
          : { serviceId: service.id, notes: notes.trim() || undefined }

    const booking = await createBooking(body)
    if (booking) {
      navigate(`/dashboard/bookings/${booking.id}`, { state: { justBooked: true } })
    }
  }

  // A 409 means someone else got there first: refresh the calendar and say so.
  useEffect(() => {
    if (errorStatus === 409) {
      setConflict(true)
      loadAvailability()
    }
  }, [errorStatus, loadAvailability])

  return {
    service, kind,
    checkIn, checkOut, guests, notes, startDate, nights, maxGuests, minNights, maxNights,
    unavailable, availabilityLoaded,
    stayQuote, packageTotal,
    problem, error, ready, notGuest, isAuthenticated, submitting,
    setDates, setGuests, setNotes, setStartDate, submit,
    today,
  }
}

export type BookingForm = ReturnType<typeof useBookingForm>
