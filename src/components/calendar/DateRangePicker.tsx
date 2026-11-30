import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, X } from 'lucide-react'
import { AvailabilityCalendar } from './AvailabilityCalendar'
import { cn } from '@/lib/utils'
import { formatDay } from '@/lib/stay'
import type { UnavailableRange } from '@/types'

interface DateRangePickerProps {
  checkIn: string | null
  checkOut: string | null
  onChange: (checkIn: string | null, checkOut: string | null) => void
  unavailable?: UnavailableRange[]
  minNights?: number
  maxNights?: number | null
  /** Shorter fields for dense layouts such as the home search plate. */
  compact?: boolean
  className?: string
  /** Wording for the dialog heading. */
  title?: string
  /** Red outline when the selection is invalid. */
  invalid?: boolean
}

const fieldBtn =
  'min-h-12 w-full text-left px-3 py-1.5 rounded-xl border bg-white text-slate-900 flex flex-col justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600'

/** Two date fields that open one calendar dialog (a bottom sheet on phones). */
export function DateRangePicker({
  checkIn,
  checkOut,
  onChange,
  unavailable,
  minNights = 1,
  maxNights = null,
  compact = false,
  className,
  title = 'Choose your dates',
  invalid,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<{ s: string | null; e: string | null }>({ s: checkIn, e: checkOut })

  const openWith = (el: HTMLButtonElement) => {
    triggerRef.current = el
    setDraft({ s: checkIn, e: checkOut })
    setOpen(true)
  }

  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // Keep Tab inside the dialog.
  const onPanelKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
      return
    }
    if (e.key !== 'Tab') return
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"]')
    if (!nodes || nodes.length === 0) return
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const handleChange = (s: string | null, e: string | null) => {
    setDraft({ s, e })
    if (s && e) {
      onChange(s, e)
      setOpen(false)
      triggerRef.current?.focus()
    }
  }

  const clear = () => {
    setDraft({ s: null, e: null })
    onChange(null, null)
  }

  const labelCls = 'text-xs font-bold text-slate-700 leading-tight'
  const valueCls = (v: string | null) => cn('text-sm leading-tight', v ? 'font-semibold text-slate-900' : 'text-slate-600')

  return (
    <>
      <div className={cn('grid grid-cols-2 gap-2', className)}>
        {([
          ['Check-in', checkIn],
          ['Check-out', checkOut],
        ] as const).map(([label, value]) => (
          <button
            key={label}
            type="button"
            onClick={(e) => openWith(e.currentTarget)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className={cn(fieldBtn, invalid ? 'border-red-600' : 'border-slate-300 hover:border-teal-600', compact && 'min-h-12')}
          >
            <span className={labelCls}>{label}</span>
            <span className={valueCls(value)}>{value ? formatDay(value) : 'Add date'}</span>
          </button>
        ))}
      </div>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-center md:p-6" role="presentation">
            <div className="absolute inset-0 bg-teal-950/60" onClick={close} aria-hidden="true" />
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              onKeyDown={onPanelKeyDown}
              className="relative z-10 w-full md:w-auto max-w-full max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl md:rounded-2xl border-4 border-marigold-400 ring-1 ring-magenta-500/60 shadow-modal p-4 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <h2 className="font-display text-xl font-extrabold text-teal-900 flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-teal-700" aria-hidden="true" />
                  {title}
                </h2>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close calendar"
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <AvailabilityCalendar
                unavailable={unavailable}
                start={draft.s}
                end={draft.e}
                onChange={handleChange}
                minNights={minNights}
                maxNights={maxNights}
                onEscape={close}
                autoFocus
              />

              <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={clear}
                  className="min-h-11 px-2 text-sm font-bold text-teal-800 underline underline-offset-4 decoration-marigold-500 decoration-2"
                >
                  Clear dates
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="min-h-11 px-6 rounded-xl bg-marigold-400 text-teal-950 font-bold border border-marigold-600/60 hover:bg-marigold-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default DateRangePicker
