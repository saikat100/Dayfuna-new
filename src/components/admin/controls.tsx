import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

export const filterSelectClass =
  'h-11 px-3 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 min-w-[160px]'

/** Switch with a visible On/Off word, so state is never colour alone. 44px touch target. */
export function ToggleSwitch({
  checked,
  onChange,
  disabled,
  label,
  showText = true,
  onText = 'On',
  offText = 'Off',
}: {
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
  label: string
  showText?: boolean
  onText?: string
  offText?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 transition-colors duration-200',
          checked ? 'bg-teal-700 border-teal-700' : 'bg-slate-200 border-slate-400'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 motion-reduce:transition-none',
            checked ? 'translate-x-5' : 'translate-x-0'
          )}
        />
      </span>
      {showText && <span className="text-xs font-semibold text-slate-700 w-7 text-left">{checked ? onText : offText}</span>}
    </button>
  )
}

interface PaginationLike {
  page: number
  totalPages: number
  hasPrev: boolean
  hasNext: boolean
  prevPage: () => void
  nextPage: () => void
}

export function PaginationBar({ pagination }: { pagination: PaginationLike }) {
  if (pagination.totalPages <= 1) return null
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
      <p className="text-sm text-slate-700" aria-live="polite">
        Page {pagination.page} of {pagination.totalPages}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="min-h-[44px]" onClick={pagination.prevPage} disabled={!pagination.hasPrev}>
          Previous
        </Button>
        <Button variant="outline" size="sm" className="min-h-[44px]" onClick={pagination.nextPage} disabled={!pagination.hasNext}>
          Next
        </Button>
      </div>
    </nav>
  )
}
