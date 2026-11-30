import { forwardRef, useId, useState } from 'react'
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export const authLink =
  'font-bold text-teal-800 underline underline-offset-4 decoration-marigold-500 decoration-2 hover:text-teal-950 inline-flex items-center min-h-11'

interface AuthFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  id: string
  label: React.ReactNode
  icon?: React.ElementType
  error?: string
  hint?: string
  /** content to the right of the label, e.g. a "Forgot password?" link */
  labelAside?: React.ReactNode
  /** trailing control inside the input (password toggle) */
  trailing?: React.ReactNode
}

/** Labelled input with icon. Error is linked via aria-describedby and announced. */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(
  ({ id, label, icon: Icon, error, hint, labelAside, trailing, className, ...props }, ref) => {
    const errId = `${id}-error`
    const hintId = `${id}-hint`
    const describedBy = [error ? errId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined
    return (
      <div>
        <div className="flex items-center justify-between gap-3 mb-1.5">
          <label htmlFor={id} className="block text-sm font-bold text-slate-800">
            {label}
          </label>
          {labelAside}
        </div>
        <div className="relative">
          {Icon && (
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none" aria-hidden="true">
              <Icon className="h-4 w-4 text-teal-700" />
            </span>
          )}
          <input
            id={id}
            ref={ref}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'block w-full min-h-12 rounded-xl border-2 bg-white py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-500 outline-none transition',
              'focus:ring-2 focus:ring-teal-600 focus:border-teal-600',
              Icon ? 'pl-10' : 'pl-3.5',
              trailing ? 'pr-12' : 'pr-3.5',
              error ? 'border-red-600 bg-red-50' : 'border-slate-300 hover:border-slate-400',
              className
            )}
            {...props}
          />
          {trailing && <span className="absolute inset-y-0 right-0 flex items-center">{trailing}</span>}
        </div>
        {hint && !error && (
          <p id={hintId} className="mt-1.5 text-xs text-slate-600">
            {hint}
          </p>
        )}
        {error && (
          <p id={errId} role="alert" className="mt-1.5 text-sm font-medium text-red-700 flex items-start gap-1.5">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            {error}
          </p>
        )}
      </div>
    )
  }
)
AuthField.displayName = 'AuthField'

export const PasswordField = forwardRef<HTMLInputElement, Omit<AuthFieldProps, 'type' | 'trailing'>>(
  (props, ref) => {
    const [show, setShow] = useState(false)
    return (
      <AuthField
        ref={ref}
        {...props}
        type={show ? 'text' : 'password'}
        trailing={
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? 'Hide password' : 'Show password'}
            aria-pressed={show}
            className="w-11 h-11 mr-0.5 inline-flex items-center justify-center rounded-lg text-teal-800 hover:bg-teal-50"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
      />
    )
  }
)
PasswordField.displayName = 'PasswordField'

export function FormAlert({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-xl border-2 border-red-200 bg-red-50 px-4 py-3">
      <AlertCircle className="h-4 w-4 text-red-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
      <p className="text-sm font-medium text-red-800">{children}</p>
    </div>
  )
}

export function SubmitButton({
  loading,
  loadingText,
  children,
  icon,
}: {
  loading: boolean
  loadingText: string
  children: React.ReactNode
  icon?: React.ReactNode
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full min-h-12 flex items-center justify-center gap-2 rounded-xl bg-marigold-400 border border-marigold-600/60 px-4 py-2.5 text-base font-bold text-teal-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.55)] hover:bg-marigold-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta-500 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          {loadingText}
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  )
}

export function AuthHeading({ title, children, className }: { title: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-7', className)}>
      <h1 className="font-display text-3xl font-extrabold text-teal-900 leading-tight">{title}</h1>
      {children && <p className="mt-1.5 text-sm text-slate-700">{children}</p>}
    </div>
  )
}
