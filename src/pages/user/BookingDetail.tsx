import { useRef, useState } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  FileText,
  Upload,
  Building2,
  Mail,
  Phone,
  Hash,
  CreditCard,
  Check,
  Clock,
  XCircle,
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { StatusBadge } from '@/components/dashboard/StatusBadge'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getBookingById } from '@/api/booking.api'
import type { Booking, BookingDocument } from '@/types'
import { BookingStatus, PaymentStatus } from '@/types'
import { formatDate, formatCurrency, cn } from '@/lib/utils'
import apiClient from '@/api/client'
import { uploadBookingDocument } from '@/api/document.api'
import { StayDetails } from '@/components/booking/StaySummary'
import { formatDay, locationLine, mapsUrl, CANCELLATION_LABEL, CANCELLATION_TEXT } from '@/lib/stay'

// ─── Status timeline ──────────────────────────────────────────────────────────

const TIMELINE_STEPS = [
  { status: 'PENDING', label: 'Pending', icon: Clock },
  { status: 'CONFIRMED', label: 'Confirmed', icon: Check },
  { status: 'IN_PROGRESS', label: 'In progress', icon: Clock },
  { status: 'COMPLETED', label: 'Completed', icon: Check },
] as const

const STATUS_ORDER: BookingStatus[] = [
  'PENDING',
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
]

function getStepIndex(status: BookingStatus): number {
  const idx = STATUS_ORDER.indexOf(status)
  return idx === -1 ? 0 : idx
}

function StatusTimeline({ status }: { status: BookingStatus }) {
  const activeIdx = getStepIndex(status)
  const isCancelled = status === 'CANCELLED'

  return (
    <div className="w-full">
      <ol className="flex items-center" aria-label="Booking progress">
        {TIMELINE_STEPS.map((step, idx) => {
          const isDone = !isCancelled && idx < activeIdx
          const isCurrent = !isCancelled && idx === activeIdx
          const isPending = isCancelled || idx > activeIdx

          return (
            <li key={step.status} className="flex-1 flex items-center" aria-current={isCurrent ? 'step' : undefined}>
              {/* Circle */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors',
                    isDone
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : isCurrent
                      ? 'bg-marigold-100 border-marigold-500 text-teal-900'
                      : 'bg-white border-slate-300 text-slate-500'
                  )}
                >
                  {isDone ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <step.icon className="w-4 h-4" />
                  )}
                </div>
                <span
                  className={cn(
                    'text-xs mt-1.5 font-medium whitespace-nowrap',
                    isCurrent ? 'text-teal-900 font-bold' : isDone ? 'text-slate-700' : 'text-slate-500'
                  )}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector line (not after last) */}
              {idx < TIMELINE_STEPS.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-0.5 mx-2 mb-5 rounded transition-colors',
                    idx < activeIdx && !isCancelled ? 'bg-teal-700' : 'bg-slate-200'
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>

      {isCancelled && (
        <div className="mt-3 flex items-center gap-2 text-red-700 text-sm font-bold" role="status">
          <XCircle className="w-4 h-4" aria-hidden="true" />
          This booking was cancelled
        </div>
      )}
    </div>
  )
}

// ─── Payment Status badge ─────────────────────────────────────────────────────

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, { variant: any; label: string }> = {
    PENDING: { variant: 'warning', label: 'Pending' },
    PAID: { variant: 'success', label: 'Paid' },
    COMPLETED: { variant: 'success', label: 'Completed' },
    FAILED: { variant: 'danger', label: 'Failed' },
    REFUNDED: { variant: 'info', label: 'Refunded' },
    PARTIALLY_REFUNDED: { variant: 'secondary', label: 'Partial refund' },
  }
  const cfg = map[status]
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function BookingDetail() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const justBooked = !!(location.state as { justBooked?: boolean } | null)?.justBooked
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const { data: booking, loading, execute: refetch } = useApi<Booking>(
    () => getBookingById(Number(id)),
    { immediate: true, deps: [id] }
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setUploadFile(file)
  }

  const handleUpload = async () => {
    if (!uploadFile || !booking) return
    setUploading(true)
    try {
      await uploadBookingDocument(booking.id, uploadFile)
      setUploadFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      refetch()
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse motion-reduce:animate-none" aria-busy="true">
        <div className="h-6 w-24 bg-slate-200 rounded" />
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 h-40" />
            <div className="bg-white rounded-xl border border-slate-200 p-5 h-32" />
          </div>
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 h-40" />
            <div className="bg-white rounded-xl border border-slate-200 p-5 h-32" />
          </div>
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-700">Booking not found.</p>
        <Link to="/dashboard/bookings" className="mt-4 inline-flex items-center min-h-11 text-teal-800 text-sm font-bold underline underline-offset-4 decoration-marigold-500 decoration-2">
          Back to bookings
        </Link>
      </div>
    )
  }

  const { service, agency, payment, documents = [] } = booking

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link
        to="/dashboard/bookings"
        className="inline-flex items-center gap-1.5 min-h-11 text-sm text-teal-800 hover:text-teal-950 font-bold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to bookings
      </Link>

      {justBooked && booking.status === 'PENDING' && (
        <p role="status" className="rounded-xl border border-parrot-300 bg-parrot-50 px-4 py-3 text-sm text-parrot-900 font-semibold">
          Your request is sent. The host will review it and confirm. You will see the status change here.
        </p>
      )}

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* ── Left Column ─────────────────────────────────────────────────── */}
        <div className="space-y-5">
          {/* Header card */}
          <Card>
            <CardBody className="space-y-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <h1 className="font-display text-2xl font-extrabold text-teal-900 leading-tight">
                  {service?.title ?? 'Listing'}
                </h1>
                <StatusBadge status={booking.status} />
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Hash className="w-4 h-4 flex-shrink-0" />
                <span className="font-mono tracking-widest text-slate-700">{booking.bookingNumber}</span>
              </div>
            </CardBody>
          </Card>

          {/* Status timeline */}
          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-slate-900">Status timeline</h2>
            </CardHeader>
            <CardBody>
              <StatusTimeline status={booking.status} />
            </CardBody>
          </Card>

          {/* Stay: dates, guests and price */}
          {(booking.checkIn || booking.guests) && (
            <Card>
              <CardHeader>
                <h2 className="font-display text-base font-bold text-slate-900">{booking.checkIn ? 'Your stay' : 'Your trip'}</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <StayDetails booking={booking} />
                {service && (locationLine(service, true) || service.address) && (
                  <div className="border-t border-slate-200 pt-3 text-sm">
                    <p className="text-slate-700">Where</p>
                    <p className="font-semibold text-slate-900">{[service.address, locationLine(service, true)].filter(Boolean).join(', ')}</p>
                    {mapsUrl(service) && (
                      <a href={mapsUrl(service)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 text-teal-800 font-bold underline underline-offset-4 decoration-marigold-500 decoration-2">
                        Open in Maps
                      </a>
                    )}
                  </div>
                )}
                {service?.cancellationPolicy && (
                  <p className="border-t border-slate-200 pt-3 text-sm text-slate-800">
                    <span className="font-bold">{CANCELLATION_LABEL[service.cancellationPolicy]} cancellation.</span>{' '}
                    {CANCELLATION_TEXT[service.cancellationPolicy]}
                  </p>
                )}
              </CardBody>
            </Card>
          )}

          {/* Service info */}
          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-slate-900">Listing details</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              {service?.thumbnail && (
                <img
                  src={service.thumbnail}
                  alt={service.title}
                  className="w-full h-48 object-cover rounded-lg border border-slate-100"
                />
              )}
              <div>
                <p className="text-sm font-semibold text-slate-900">{service?.title}</p>
                {agency && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                    <Building2 className="w-3.5 h-3.5" />
                    {agency.name}
                  </div>
                )}
              </div>
              {!booking.checkIn && !booking.guests && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Total</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(booking.totalAmount, booking.currency)}
                  </span>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Booking details */}
          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-slate-900">Booking info</h2>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              {booking.scheduledDate && !booking.checkIn && (
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Calendar className="w-4 h-4" />
                    Preferred start date
                  </div>
                  <span className="font-medium text-slate-800 text-right">
                    {formatDay(booking.scheduledDate)}
                  </span>
                </div>
              )}
              <div className="flex items-start justify-between gap-2">
                <span className="text-slate-500">Created</span>
                <span className="font-medium text-slate-800">{formatDate(booking.createdAt)}</span>
              </div>
              {booking.notes && (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-600 uppercase tracking-wide font-bold mb-1">Notes</p>
                  <p className="text-slate-700 leading-relaxed">{booking.notes}</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* ── Right Column ────────────────────────────────────────────────── */}
        <div className="space-y-5">
          {/* Payment card */}
          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-slate-900">Payment</h2>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              {payment ? (
                <>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <CreditCard className="w-4 h-4" />
                      Method
                    </div>
                    <span className="font-medium text-slate-800 capitalize">
                      {payment.method.replace(/_/g, ' ').toLowerCase()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Amount</span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(payment.amount, payment.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Status</span>
                    <PaymentStatusBadge status={payment.status} />
                  </div>
                  {payment.paidAt && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Paid on</span>
                      <span className="font-medium text-slate-800">{formatDate(payment.paidAt)}</span>
                    </div>
                  )}
                  {payment.transactionId && (
                    <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                      Txn: <span className="font-mono">{payment.transactionId}</span>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-slate-600 text-sm">No payment information available.</p>
              )}
            </CardBody>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <h2 className="font-display text-base font-bold text-slate-900">Documents</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              {documents.length > 0 ? (
                <ul className="space-y-2">
                  {documents.map((doc: BookingDocument) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between gap-3 bg-slate-50 rounded-lg px-3 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-slate-600 flex-shrink-0" />
                        <span className="text-sm text-slate-700 truncate">{doc.name}</span>
                      </div>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-teal-800 hover:text-teal-950 font-bold underline underline-offset-4 flex-shrink-0 min-h-11 inline-flex items-center"
                      >
                        View
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-600">No documents uploaded yet.</p>
              )}

              {/* Upload */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  aria-label="Choose a document to upload"
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
                {uploadFile ? (
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-700 truncate flex-1">{uploadFile.name}</span>
                    <Button
                      size="sm"
                      className="min-h-11"
                      onClick={handleUpload}
                      isLoading={uploading}
                      leftIcon={<Upload className="w-3.5 h-3.5" />}
                    >
                      Upload
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadFile(null)
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                      className="text-slate-700 hover:text-slate-900 text-sm font-medium min-h-11 px-2 underline underline-offset-4"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-11"
                    onClick={() => fileInputRef.current?.click()}
                    leftIcon={<Upload className="w-3.5 h-3.5" />}
                  >
                    Upload document
                  </Button>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Agency contact */}
          {agency && (
            <Card>
              <CardHeader>
                <h2 className="font-display text-base font-bold text-slate-900">Host contact</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="flex items-center gap-3">
                  {agency.logo ? (
                    <img
                      src={agency.logo}
                      alt={agency.name}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-teal-700" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{agency.name}</p>
                    {agency.city && (
                      <p className="text-xs text-slate-500">{agency.city}, {agency.country}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  {agency.email && (
                    <a
                      href={`mailto:${agency.email}`}
                      className="flex items-center gap-2 text-slate-600 hover:text-teal-800 transition-colors min-h-11"
                    >
                      <Mail className="w-4 h-4 text-slate-600" />
                      {agency.email}
                    </a>
                  )}
                  {agency.phone && (
                    <a
                      href={`tel:${agency.phone}`}
                      className="flex items-center gap-2 text-slate-600 hover:text-teal-800 transition-colors min-h-11"
                    >
                      <Phone className="w-4 h-4 text-slate-600" />
                      {agency.phone}
                    </a>
                  )}
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
