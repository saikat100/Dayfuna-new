import { useState } from 'react'
import { createBooking as apiCreate, updateBookingStatus, type CreateBookingInput } from '@/api/booking.api'
import type { Booking } from '@/types'

export function useBooking() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<number | null>(null)

  const createBooking = async (data: CreateBookingInput): Promise<Booking | null> => {
    setLoading(true); setError(null); setErrorStatus(null)
    try {
      const res = await apiCreate(data)
      return res ?? null
    } catch (e: any) {
      setErrorStatus(e?.status ?? e?.response?.status ?? null)
      setError(e?.message || e?.response?.data?.message || 'Failed to create booking')
      return null
    } finally { setLoading(false) }
  }

  const cancelBooking = async (id: number, reason: string): Promise<boolean> => {
    setLoading(true); setError(null)
    try {
      await updateBookingStatus(id, 'CANCELLED', reason)
      return true
    } catch (e: any) {
      setError(e?.message || e?.response?.data?.message || 'Failed to cancel booking')
      return false
    } finally { setLoading(false) }
  }

  return { createBooking, cancelBooking, loading, error, errorStatus }
}
