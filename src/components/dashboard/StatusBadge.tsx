import { Clock, CheckCircle2, Loader, BadgeCheck, XCircle, Ban, Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BookingStatus } from '@/types'

// Status is shown by icon + label + colour, never colour alone.
const statusConfig: Record<BookingStatus, { label: string; Icon: React.ElementType; tone: string }> = {
  PENDING: { label: 'Pending', Icon: Clock, tone: 'bg-marigold-100 text-marigold-900 border-marigold-300' },
  CONFIRMED: { label: 'Confirmed', Icon: BadgeCheck, tone: 'bg-teal-100 text-teal-900 border-teal-300' },
  IN_PROGRESS: { label: 'In progress', Icon: Loader, tone: 'bg-magenta-50 text-magenta-800 border-magenta-200' },
  COMPLETED: { label: 'Completed', Icon: CheckCircle2, tone: 'bg-parrot-100 text-parrot-800 border-parrot-300' },
  CANCELLED: { label: 'Cancelled', Icon: XCircle, tone: 'bg-red-50 text-red-800 border-red-200' },
  REJECTED: { label: 'Rejected', Icon: Ban, tone: 'bg-slate-100 text-slate-700 border-slate-300' },
  REFUNDED: { label: 'Refunded', Icon: Undo2, tone: 'bg-slate-100 text-teal-900 border-teal-300' },
}

export function StatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  const config = statusConfig[status] ?? { label: String(status), Icon: Clock, tone: 'bg-slate-100 text-slate-700 border-slate-300' }
  const { Icon } = config
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap', config.tone, className)}>
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      {config.label}
    </span>
  )
}
