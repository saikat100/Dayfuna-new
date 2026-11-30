import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useSearchParams } from 'react-router-dom'
import { Lock, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react'
import { resetPassword } from '@/api/auth.api'
import { AuthField, PasswordField, FormAlert, SubmitButton, AuthHeading, authLink } from '@/components/auth/AuthFields'

// ─── Schema ──────────────────────────────────────────────────────────────────

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

type ResetFormData = z.infer<typeof resetSchema>

// ─── Component ────────────────────────────────────────────────────────────────

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  })

  const onSubmit = async (data: ResetFormData) => {
    if (!token) return
    setFormError(null)
    setIsLoading(true)
    try {
      await resetPassword(token, data.password)
      setSubmitted(true)
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'message' in err &&
        typeof (err as { message: unknown }).message === 'string'
      ) {
        setFormError((err as { message: string }).message)
      } else {
        setFormError('Something went wrong. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  // ── Missing/invalid link state ────────────────────────────────────────────

  if (!token) {
    return (
      <div className="w-full text-center" role="alert">
        <div className="mb-5 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 ring-2 ring-red-200">
            <AlertCircle className="h-8 w-8 text-red-700" aria-hidden="true" />
          </div>
        </div>
        <h1 className="font-display text-3xl font-extrabold text-teal-900 mb-2">Invalid reset link</h1>
        <p className="text-sm text-slate-700 max-w-sm mx-auto leading-relaxed">
          This password reset link is missing its token. Please request a new one.
        </p>
        <Link to="/forgot-password" className="mt-6 inline-flex items-center justify-center gap-2 min-h-12 rounded-xl bg-marigold-400 border border-marigold-600/60 px-6 text-base font-bold text-teal-950 hover:bg-marigold-300 transition-colors">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Request a new link
        </Link>
      </div>
    )
  }

  // ── Success state ─────────────────────────────────────────────────────────

  if (submitted) {
    return (
      <div className="w-full text-center" role="status">
        <div className="mb-5 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-parrot-100 ring-2 ring-parrot-300">
            <CheckCircle className="h-8 w-8 text-parrot-800" aria-hidden="true" />
          </div>
        </div>
        <h1 className="font-display text-3xl font-extrabold text-teal-900 mb-2">Password reset</h1>
        <p className="text-sm text-slate-700 max-w-sm mx-auto leading-relaxed">
          Your password has been changed. You can now sign in with your new password.
        </p>
        <Link to="/login" className="mt-6 inline-flex items-center justify-center gap-2 min-h-12 rounded-xl bg-marigold-400 border border-marigold-600/60 px-6 text-base font-bold text-teal-950 hover:bg-marigold-300 transition-colors">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    )
  }

  // ── Form state ────────────────────────────────────────────────────────────

  return (
    <div className="w-full">
      <AuthHeading title="Set a new password">Choose a new password for your account.</AuthHeading>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <PasswordField
          id="password"
          label="New password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          hint="8+ characters, one uppercase letter and one number."
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordField
          id="confirmPassword"
          label="Confirm new password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {formError && <FormAlert>{formError}</FormAlert>}

        <SubmitButton loading={isLoading} loadingText="Resetting password…">Reset password</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-700">
        Remembered it?{' '}
        <Link to="/login" className={authLink}>
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
