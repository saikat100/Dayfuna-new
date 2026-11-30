import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Trash2, Lock } from 'lucide-react'
import { PageHeader } from '@/components/admin/PageHeader'
import { AvailabilityCalendar } from '@/components/calendar/AvailabilityCalendar'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import {
  createServiceBlock,
  deleteServiceBlock,
  getServiceAvailability,
  getServiceBlocks,
  getServiceById,
} from '@/api/service.api'
import { addDays, formatDay, nightsBetween, plural, todayISO } from '@/lib/stay'
import type { Service, ServiceBlock, UnavailableRange } from '@/types'

function rangeText(start: string, end: string) {
  return start === end ? formatDay(start) : `${formatDay(start)} to ${formatDay(end)}`
}

/** Host view of one listing's calendar: guest bookings (read only) and dates the host has blocked. */
export default function AgencyAvailability() {
  const { id } = useParams<{ id: string }>()
  const serviceId = Number(id)

  const [service, setService] = useState<Service | null>(null)
  const [blocks, setBlocks] = useState<ServiceBlock[]>([])
  const [bookings, setBookings] = useState<UnavailableRange[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [start, setStart] = useState<string | null>(null)
  const [end, setEnd] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [removeTarget, setRemoveTarget] = useState<ServiceBlock | null>(null)
  const [removing, setRemoving] = useState(false)

  const today = todayISO()

  const load = useCallback(async () => {
    try {
      const [svc, bl, av] = await Promise.all([
        getServiceById(serviceId),
        getServiceBlocks(serviceId),
        getServiceAvailability(serviceId, today, addDays(today, 365)),
      ])
      setService(svc)
      setBlocks(bl)
      setBookings(av.unavailable.filter((r) => r.type === 'booking'))
      setLoadError(null)
    } catch (e: any) {
      setLoadError(e?.message ?? 'Could not load this listing.')
    } finally {
      setLoading(false)
    }
  }, [serviceId, today])

  useEffect(() => {
    load()
  }, [load])

  const unavailable = useMemo<UnavailableRange[]>(
    () => [
      ...bookings,
      ...blocks.map((b) => ({ startDate: b.startDate, endDate: b.endDate, type: 'block' as const, reason: b.reason })),
    ],
    [bookings, blocks]
  )

  const upcomingBlocks = blocks.filter((b) => b.endDate >= today)

  const addBlock = async () => {
    if (!start) return
    setSaving(true)
    setFormError(null)
    setNotice(null)
    const last = end ?? start
    try {
      await createServiceBlock(serviceId, { startDate: start, endDate: last, reason: reason.trim() || undefined })
      setNotice(`Blocked ${rangeText(start, last)}.`)
      setStart(null)
      setEnd(null)
      setReason('')
      await load()
    } catch (e: any) {
      setFormError(
        e?.status === 409
          ? 'Those dates overlap a guest booking, so they cannot be blocked.'
          : e?.message ?? 'Could not block those dates.'
      )
    } finally {
      setSaving(false)
    }
  }

  const removeBlock = async () => {
    if (!removeTarget) return
    setRemoving(true)
    try {
      await deleteServiceBlock(serviceId, removeTarget.id)
      setNotice(`Opened ${rangeText(removeTarget.startDate, removeTarget.endDate)} for booking again.`)
      setRemoveTarget(null)
      await load()
    } catch (e: any) {
      setFormError(e?.message ?? 'Could not remove that block.')
      setRemoveTarget(null)
    } finally {
      setRemoving(false)
    }
  }

  if (loading) {
    return <div className="h-96 rounded-2xl bg-teal-100/60 animate-pulse motion-reduce:animate-none" aria-busy="true" aria-label="Loading calendar" />
  }

  if (loadError || !service) {
    return (
      <div className="space-y-4">
        <p role="alert" className="text-red-800">{loadError ?? 'Listing not found.'}</p>
        <Link to="/agency/services" className="text-teal-800 font-bold underline underline-offset-4">Back to listings</Link>
      </div>
    )
  }

  const days = start ? nightsBetween(start, end ?? start) + 1 : 0

  return (
    <div className="space-y-6">
      <Link to="/agency/services" className="inline-flex items-center gap-1.5 min-h-11 text-sm text-teal-800 hover:text-teal-950 font-bold">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to listings
      </Link>

      <PageHeader
        title="Availability"
        description={`${service.title}. Block days you cannot host. Guest bookings show on the calendar and cannot be changed here.`}
      />

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_22rem] gap-6 items-start">
        <Card>
          <CardBody>
            <AvailabilityCalendar
              mode="block"
              unavailable={unavailable}
              start={start}
              end={end}
              onChange={(s, e) => { setStart(s); setEnd(e); setFormError(null) }}
            />
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">Block dates</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              {start ? (
                <p className="text-sm text-slate-800" role="status">
                  <span className="font-bold">{rangeText(start, end ?? start)}</span>
                  <span className="text-slate-700"> ({plural(days, 'day')})</span>
                </p>
              ) : (
                <p className="text-sm text-slate-700">Pick the first and last day on the calendar. A single day is fine: pick it twice.</p>
              )}
              {start && !end && (
                <button type="button" onClick={() => setEnd(start)} className="min-h-11 text-sm font-bold text-teal-800 underline underline-offset-4 decoration-marigold-500 decoration-2">
                  Block just this day
                </button>
              )}
              <div>
                <label htmlFor="block-reason" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Reason <span className="font-normal text-slate-600">(only you see this)</span>
                </label>
                <input
                  id="block-reason"
                  value={reason}
                  maxLength={300}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Repairs, family visit, ..."
                  className="w-full min-h-11 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              {formError && <p role="alert" className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{formError}</p>}
              {notice && <p role="status" className="text-sm text-parrot-900 bg-parrot-50 border border-parrot-300 rounded-lg px-3 py-2">{notice}</p>}
              <Button className="w-full" onClick={addBlock} isLoading={saving} disabled={!start || saving} leftIcon={<Lock className="w-4 h-4" />}>
                Block these dates
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">Blocked by you</h2>
            </CardHeader>
            <CardBody className="p-0">
              {upcomingBlocks.length === 0 ? (
                <p className="p-6 text-sm text-slate-700">No blocked dates.</p>
              ) : (
                <ul className="divide-y divide-slate-100 list-none">
                  {upcomingBlocks.map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-3 px-6 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">{rangeText(b.startDate, b.endDate)}</p>
                        {b.reason && <p className="text-xs text-slate-700 truncate">{b.reason}</p>}
                      </div>
                      <Button
                        variant="ghost"
                        size="lg"
                        className="text-red-700 hover:bg-red-50 hover:text-red-800 flex-shrink-0"
                        onClick={() => setRemoveTarget(b)}
                        aria-label={`Remove block ${rangeText(b.startDate, b.endDate)}`}
                        leftIcon={<Trash2 className="w-4 h-4" />}
                      >
                        Remove
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">Booked by guests</h2>
            </CardHeader>
            <CardBody className="p-0">
              {bookings.length === 0 ? (
                <p className="p-6 text-sm text-slate-700">No upcoming bookings in the next year.</p>
              ) : (
                <ul className="divide-y divide-slate-100 list-none">
                  {bookings.map((b, i) => (
                    <li key={i} className="px-6 py-3 text-sm">
                      <span className="font-bold text-slate-900">{formatDay(b.startDate)}</span>
                      <span className="text-slate-700"> to </span>
                      <span className="font-bold text-slate-900">{formatDay(addDays(b.endDate, 1))}</span>
                      <span className="block text-xs text-slate-700">{plural(nightsBetween(b.startDate, addDays(b.endDate, 1)), 'night')}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="px-6 pb-4 text-xs text-slate-700">
                Open <Link to="/agency/bookings" className="text-teal-800 font-bold underline underline-offset-2">Bookings</Link> to manage requests.
              </p>
            </CardBody>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={removeBlock}
        title="Remove block"
        description={removeTarget ? `Guests will be able to book ${rangeText(removeTarget.startDate, removeTarget.endDate)} again.` : ''}
        confirmLabel="Remove block"
        isLoading={removing}
        variant="danger"
      />
    </div>
  )
}
