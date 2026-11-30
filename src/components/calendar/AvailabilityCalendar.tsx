import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { addDays, nightsBetween, parseISODate, plural, toISODate, todayISO } from '@/lib/stay'
import type { UnavailableRange } from '@/types'

type Occupancy = 'booking' | 'block'

export interface AvailabilityCalendarProps {
  /** Nights that cannot be booked (from the availability endpoint). */
  unavailable?: UnavailableRange[]
  start: string | null
  end: string | null
  onChange: (start: string | null, end: string | null) => void
  /** stay: end is the departure day (exclusive). block: end is the last day (inclusive). */
  mode?: 'stay' | 'block'
  minNights?: number
  maxNights?: number | null
  /** Latest day that can be picked. Defaults to a year from today. */
  maxDate?: string
  /** Number of months shown. Defaults to 2 on wide screens and 1 on phones. */
  months?: 1 | 2
  onEscape?: () => void
  autoFocus?: boolean
  showLegend?: boolean
  className?: string
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })
const longFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

function useWide() {
  const query = '(min-width: 768px)'
  const [wide, setWide] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : true))
  useEffect(() => {
    const mq = window.matchMedia(query)
    const fn = () => setWide(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  return wide
}

function monthStart(iso: string): string {
  return `${iso.slice(0, 7)}-01`
}

function addMonths(iso: string, n: number): string {
  const d = parseISODate(iso)
  return toISODate(new Date(d.getFullYear(), d.getMonth() + n, 1))
}

function buildOccupancy(ranges: UnavailableRange[]): Map<string, Occupancy> {
  const map = new Map<string, Occupancy>()
  for (const r of ranges) {
    let d = r.startDate.slice(0, 10)
    const last = r.endDate.slice(0, 10)
    let guard = 0
    while (d <= last && guard++ < 800) {
      // a booking mark wins over a block mark
      if (r.type === 'booking' || !map.has(d)) map.set(d, r.type)
      d = addDays(d, 1)
    }
  }
  return map
}

export function AvailabilityCalendar({
  unavailable = [],
  start,
  end,
  onChange,
  mode = 'stay',
  minNights = 1,
  maxNights = null,
  maxDate,
  months,
  onEscape,
  autoFocus = false,
  showLegend = true,
  className,
}: AvailabilityCalendarProps) {
  const wide = useWide()
  const shown = months ?? (wide ? 2 : 1)
  const today = todayISO()
  const limit = maxDate ?? addDays(today, 365)
  const occupancy = useMemo(() => buildOccupancy(unavailable), [unavailable])

  const [view, setView] = useState(() => monthStart(start ?? today))
  const [focusDay, setFocusDay] = useState<string>(() => start ?? today)
  const [hover, setHover] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const wantFocus = useRef(autoFocus)

  const firstMonth = monthStart(today)
  const lastMonth = monthStart(limit)
  const canPrev = view > firstMonth
  const canNext = addMonths(view, shown - 1) < lastMonth

  // The next occupied night after the chosen start: the stay cannot run past it.
  const barrier = useMemo(() => {
    if (!start || end) return null
    let d = mode === 'stay' ? addDays(start, 1) : start
    for (let i = 0; i < 800 && d <= limit; i++) {
      if (occupancy.has(d)) return d
      d = addDays(d, 1)
    }
    return null
  }, [start, end, occupancy, limit, mode])

  const awaitingEnd = !!start && !end

  function isOccupied(iso: string) {
    return occupancy.has(iso)
  }

  /** Can this day begin a range? */
  function canStart(iso: string) {
    return iso >= today && iso <= limit && !isOccupied(iso)
  }

  /** Why a day cannot be the end of the range (null when it can). */
  function endProblem(iso: string): 'before' | 'min' | 'max' | 'taken' | null {
    if (!start) return null
    if (mode === 'stay') {
      if (iso <= start) return 'before'
      if (barrier && iso > barrier) return 'taken'
      const n = nightsBetween(start, iso)
      if (n < minNights) return 'min'
      if (maxNights && n > maxNights) return 'max'
      if (iso > limit) return 'taken'
      return null
    }
    if (iso < start) return 'before'
    if (barrier && iso >= barrier) return 'taken'
    if (iso > limit) return 'taken'
    return null
  }

  type Cell = {
    disabled: boolean
    reason: string | null
    occupied: Occupancy | null
    checkoutOnly: boolean
  }

  function cellState(iso: string): Cell {
    const occ = occupancy.get(iso) ?? null
    const past = iso < today
    const beyond = iso > limit
    if (awaitingEnd) {
      const problem = endProblem(iso)
      if (problem === null) {
        // an occupied day can still be a departure day in stay mode
        return { disabled: false, reason: null, occupied: occ, checkoutOnly: mode === 'stay' && !!occ }
      }
      // allow restarting the selection from a free day
      if (canStart(iso)) return { disabled: false, reason: null, occupied: occ, checkoutOnly: false }
      const reason = past ? 'in the past' : occ ? (occ === 'booking' ? 'already booked' : 'not available') : problem === 'min' ? `shorter than the ${plural(minNights, 'night')} minimum` : problem === 'max' ? `longer than the ${plural(maxNights ?? 0, 'night')} maximum` : beyond ? 'too far ahead' : 'not available'
      return { disabled: true, reason, occupied: occ, checkoutOnly: false }
    }
    if (canStart(iso)) return { disabled: false, reason: null, occupied: occ, checkoutOnly: false }
    const reason = past ? 'in the past' : occ ? (occ === 'booking' ? 'already booked' : 'not available') : 'too far ahead'
    return { disabled: true, reason, occupied: occ, checkoutOnly: false }
  }

  function pick(iso: string) {
    const st = cellState(iso)
    if (st.disabled) return
    if (!start || end) {
      onChange(iso, null)
      return
    }
    if (endProblem(iso) === null) {
      onChange(start, iso)
    } else {
      onChange(iso, null)
    }
    setHover(null)
  }

  // Keep the roving focus inside the visible months.
  function moveFocus(next: string) {
    if (next < today) next = today
    if (next > limit) next = limit
    wantFocus.current = true
    setFocusDay(next)
    const ms = monthStart(next)
    if (ms < view) setView(ms)
    else if (ms > addMonths(view, shown - 1)) setView(addMonths(ms, -(shown - 1)))
  }

  useEffect(() => {
    if (!wantFocus.current) return
    wantFocus.current = false
    rootRef.current?.querySelector<HTMLElement>(`[data-date="${focusDay}"]`)?.focus()
  }, [focusDay, view])

  function onKeyDown(e: React.KeyboardEvent) {
    const d = parseISODate(focusDay)
    const dow = d.getDay()
    let next: string | null = null
    switch (e.key) {
      case 'ArrowLeft': next = addDays(focusDay, -1); break
      case 'ArrowRight': next = addDays(focusDay, 1); break
      case 'ArrowUp': next = addDays(focusDay, -7); break
      case 'ArrowDown': next = addDays(focusDay, 7); break
      case 'Home': next = addDays(focusDay, -dow); break
      case 'End': next = addDays(focusDay, 6 - dow); break
      case 'PageUp': next = toISODate(new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), 28))); break
      case 'PageDown': next = toISODate(new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), 28))); break
      case 'Escape':
        if (onEscape) {
          e.preventDefault()
          e.stopPropagation()
          onEscape()
        }
        return
      default: return
    }
    e.preventDefault()
    moveFocus(next)
  }

  const previewEnd = awaitingEnd && hover && endProblem(hover) === null ? hover : null
  const rangeEnd = end ?? previewEnd

  const nightsChosen = start && end ? (mode === 'stay' ? nightsBetween(start, end) : nightsBetween(start, end) + 1) : null
  const hint = awaitingEnd
    ? mode === 'stay'
      ? 'Now pick your check-out day.'
      : 'Now pick the last day to block.'
    : nightsChosen
      ? `${plural(nightsChosen, mode === 'stay' ? 'night' : 'day')} selected.`
      : mode === 'stay'
        ? 'Pick your check-in day.'
        : 'Pick the first day to block.'

  const monthList = Array.from({ length: shown }, (_, i) => addMonths(view, i))

  return (
    <div ref={rootRef} className={cn('select-none', className)} onKeyDown={onKeyDown}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <button
          type="button"
          onClick={() => setView(addMonths(view, -1))}
          disabled={!canPrev}
          aria-label="Previous month"
          className="w-11 h-11 rounded-xl border border-slate-300 bg-white text-slate-800 flex items-center justify-center hover:bg-teal-50 disabled:opacity-35 disabled:pointer-events-none"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <p className="text-sm text-slate-700 text-center flex-1" role="status" aria-live="polite">
          {hint}
          {mode === 'stay' && minNights > 1 && !nightsChosen && (
            <span className="block text-xs text-slate-600">Minimum stay: {plural(minNights, 'night')}.</span>
          )}
        </p>
        <button
          type="button"
          onClick={() => setView(addMonths(view, 1))}
          disabled={!canNext}
          aria-label="Next month"
          className="w-11 h-11 rounded-xl border border-slate-300 bg-white text-slate-800 flex items-center justify-center hover:bg-teal-50 disabled:opacity-35 disabled:pointer-events-none"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className={cn('grid gap-x-8 gap-y-5', shown === 2 ? 'grid-cols-2' : 'grid-cols-1')}>
        {monthList.map((m) => {
          const first = parseISODate(m)
          const lead = first.getDay()
          const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
          const cells: (string | null)[] = [
            ...Array.from({ length: lead }, () => null),
            ...Array.from({ length: daysInMonth }, (_, i) => `${m.slice(0, 8)}${String(i + 1).padStart(2, '0')}`),
          ]
          while (cells.length % 7) cells.push(null)
          const weeks: (string | null)[][] = []
          for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

          return (
            <div key={m} role="grid" aria-label={monthFmt.format(first)} className="min-w-0">
              <p className="font-display font-extrabold text-teal-900 text-center mb-1" aria-hidden="true">
                {monthFmt.format(first)}
              </p>
              <div role="row" className="grid grid-cols-7 text-center text-xs font-bold text-slate-700 mb-1">
                {WEEKDAYS.map((w) => (
                  <span key={w} role="columnheader" className="py-1">{w}</span>
                ))}
              </div>
              {weeks.map((week, wi) => (
                <div role="row" key={wi} className="grid grid-cols-7">
                  {week.map((iso, di) => {
                    if (!iso) return <span key={di} role="gridcell" className="h-11" />
                    const st = cellState(iso)
                    const isStart = iso === start
                    const isEnd = iso === end
                    const inRange = !!start && !!rangeEnd && iso > start && iso < rangeEnd
                    const isPreviewEnd = !end && !!previewEnd && iso === previewEnd
                    const isToday = iso === today
                    const dayNum = Number(iso.slice(8))
                    const rangeBg = !!start && !!rangeEnd && start !== rangeEnd && (isStart || isEnd || isPreviewEnd || inRange)

                    const label = [
                      longFmt.format(parseISODate(iso)),
                      isStart ? (mode === 'stay' ? 'check-in day' : 'first day') : null,
                      isEnd ? (mode === 'stay' ? 'check-out day' : 'last day') : null,
                      inRange ? 'in your selection' : null,
                      st.checkoutOnly ? 'available for check-out only' : null,
                      st.disabled ? `unavailable, ${st.reason}` : !st.checkoutOnly ? 'available' : null,
                      isToday ? 'today' : null,
                    ].filter(Boolean).join(', ')

                    const mark = st.occupied && (st.disabled || st.checkoutOnly)

                    return (
                      <div
                        key={iso}
                        role="gridcell"
                        className={cn(
                          'relative h-11',
                          rangeBg && 'bg-marigold-100',
                          rangeBg && (isStart) && 'rounded-l-full',
                          rangeBg && (isEnd || isPreviewEnd) && 'rounded-r-full',
                        )}
                      >
                        <button
                          type="button"
                          data-date={iso}
                          tabIndex={iso === focusDay ? 0 : -1}
                          aria-label={label}
                          aria-disabled={st.disabled || undefined}
                          aria-pressed={isStart || isEnd}
                          onClick={() => pick(iso)}
                          onFocus={() => { setFocusDay(iso); if (awaitingEnd) setHover(iso) }}
                          onMouseEnter={() => awaitingEnd && setHover(iso)}
                          onMouseLeave={() => setHover(null)}
                          className={cn(
                            'relative w-full h-11 flex items-center justify-center text-sm font-semibold rounded-full',
                            'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-magenta-500 focus-visible:z-10',
                            (isStart || isEnd) && 'bg-marigold-400 text-teal-950 border border-marigold-600/70 font-extrabold',
                            !isStart && !isEnd && !st.disabled && 'text-slate-900 hover:bg-teal-100',
                            !isStart && !isEnd && st.disabled && !mark && 'text-slate-500 cursor-not-allowed',
                            !isStart && !isEnd && st.disabled && mark && 'text-slate-600 cursor-not-allowed line-through decoration-2',
                            mark && !isStart && !isEnd && (st.occupied === 'block' ? 'cal-hatch-block' : 'cal-hatch-booked'),
                            isToday && !isStart && !isEnd && 'ring-2 ring-teal-600 ring-inset',
                          )}
                        >
                          {dayNum}
                        </button>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          )
        })}
      </div>

      {showLegend && (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-700 list-none" aria-label="Calendar key">
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-marigold-400 border border-marigold-600/70" aria-hidden="true" />
            {mode === 'stay' ? 'Your dates' : 'Selected'}
          </li>
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full cal-hatch-booked text-[10px] leading-5 text-center text-slate-600 line-through" aria-hidden="true">8</span>
            {mode === 'stay' ? 'Not available' : 'Booked by a guest'}
          </li>
          {mode === 'block' && (
            <li className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full cal-hatch-block text-[10px] leading-5 text-center text-slate-600 line-through" aria-hidden="true">8</span>
              Blocked by you
            </li>
          )}
          {mode === 'stay' && <li className="text-slate-700">You can check in on a day another guest checks out.</li>}
        </ul>
      )}
    </div>
  )
}

export default AvailabilityCalendar
