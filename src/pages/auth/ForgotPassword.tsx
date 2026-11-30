import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { Mail, CheckCircle, ArrowLeft } from 'lucide-react'
import { forgotPassword } from '@/api/auth.api'
import { AuthField, PasswordField, FormAlert, SubmitButton, AuthHeading, authLink } from '@/components/auth/AuthFields'

// ─── Schema ──────────────────────────────────────────────────────────────────

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

type ForgotFormData = z.infer<typeof forgotSchema>

// ─── Component ────────────────────────────────────────────────────────────────

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  })

  const onSubmit = async (data: ForgotFormData) => {
    setFormError(null)
    setIsLoading(true)
    try {
      await forgotPassword(data.email)
      setSubmittedEmail(data.email)
      setSubmitted(true)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setFormError(err.message)
      } else if (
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

  // ── Success state ─────────────────────────────────────────────────────────

  if (submitted) {
    return (
      <div className="w-full text-center" role="status">
        <div className="mb-5 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-parrot-100 ring-2 ring-parrot-300">
            <CheckCircle className="h-8 w-8 text-parrot-800" aria-hidden="true" />
          </div>
        </div>

        <h1 className="font-display text-3xl font-extrabold text-teal-900 mb-2">Check your email</h1>
        <p className="text-sm text-slate-700 max-w-sm mx-auto leading-relaxed">
          We sent a password reset link to{' '}
          <span className="font-bold text-slate-900 break-all">{submittedEmail}</span>. Open it to choose a new password.
        </p>

        <p className="mt-4 text-sm text-slate-700">
          Nothing arrived? Check your spam folder or{' '}
          <button type="button" onClick={() => setSubmitted(false)} className={authLink}>
            try again
          </button>
          .
        </p>

        <Link
          to="/login"
          className="mt-6 inline-flex items-center justify-center gap-2 min-h-12 rounded-xl bg-marigold-400 border border-marigold-600/60 px-6 text-base font-bold text-teal-950 hover:bg-marigold-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    )
  }

  // ── Form state ────────────────────────────────────────────────────────────

  return (
    <div className="w-full">
      <AuthHeading title="Forgot your password?">Enter your email and we will send you a reset link.</AuthHeading>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <AuthField
          id="email"
          label="Email address"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        {formError && <FormAlert>{formError}</FormAlert>}

        <SubmitButton loading={isLoading} loadingText="Sending reset link…">Send reset link</SubmitButton>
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
