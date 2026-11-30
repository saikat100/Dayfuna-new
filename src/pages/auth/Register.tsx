import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { User, Building2, Mail, Lock, Phone, Briefcase, CheckCircle2, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { UserRole } from '@/types'
import { AuthField, PasswordField, FormAlert, SubmitButton, AuthHeading, authLink } from '@/components/auth/AuthFields'

// ─── Schemas ─────────────────────────────────────────────────────────────────

const baseSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.email('Invalid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
    phone: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

const agencySchema = baseSchema.and(
  z.object({
    agencyName: z.string().min(2, 'Host or agency name must be at least 2 characters'),
  })
)

type RegisterFormData = z.infer<typeof baseSchema> & { agencyName?: string }

// ─── Password strength ────────────────────────────────────────────────────────

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: '' }
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-600' }
  if (score <= 2) return { score, label: 'Fair', color: 'bg-marigold-500' }
  if (score <= 3) return { score, label: 'Good', color: 'bg-teal-500' }
  if (score <= 4) return { score, label: 'Strong', color: 'bg-parrot-600' }
  return { score, label: 'Very strong', color: 'bg-parrot-700' }
}

// ─── Redirect map ─────────────────────────────────────────────────────────────

const redirectMap: Record<UserRole, string> = {
  ['ADMIN']: '/admin',
  ['AGENCY']: '/agency',
  ['USER']: '/dashboard',
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Register() {
  const navigate = useNavigate()
  const { register: registerUser, isLoading } = useAuth()

  const [role, setRole] = useState<UserRole | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [passwordValue, setPasswordValue] = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const schema = role === 'AGENCY' ? agencySchema : baseSchema

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
  })

  // Watch password for strength indicator
  const watchedPassword = watch('password', '')
  const strength = getPasswordStrength(watchedPassword ?? '')

  const onSubmit = async (data: RegisterFormData) => {
    if (!role) {
      setFormError('Please select an account type first.')
      return
    }
    if (!agreedToTerms) {
      setFormError('Please agree to the Terms of Service and Privacy Policy to continue.')
      return
    }
    setFormError(null)
    try {
      await registerUser(data.name, data.email, data.password, role, data.agencyName)
      navigate(redirectMap[role as UserRole] ?? '/')
    } catch (err: unknown) {
      // axios errors come as plain AppError objects { message, status }
      const message =
        (err as any)?.message ||
        (err instanceof Error ? err.message : null) ||
        'Registration failed. Please try again.'
      const status = (err as any)?.status
      if (status === 409) {
        setFormError('An account with this email already exists. Please sign in instead.')
      } else {
        setFormError(message)
      }
    }
  }

  // ── Step 1: Role selection ────────────────────────────────────────────────

  if (!role) {
    const choices = [
      { value: 'USER' as UserRole, Icon: User, title: 'I want to book', text: 'Find apartments, houses, hotels and travel packages, and message the host.', chip: 'bg-marigold-400 text-teal-950' },
      { value: 'AGENCY' as UserRole, Icon: Building2, title: 'I host stays or trips', text: 'List your apartment, house, hotel or travel packages and manage bookings.', chip: 'bg-magenta-600 text-white' },
    ]
    return (
      <div className="w-full">
        <AuthHeading title="Create your account">How will you use Dayfuna?</AuthHeading>

        <div className="grid grid-cols-1 gap-3">
          {choices.map(({ value, Icon, title, text, chip }) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              className="flex items-start gap-4 rounded-2xl border-2 border-slate-300 bg-white p-4 text-left transition-colors hover:border-teal-600 hover:bg-teal-50 min-h-11"
            >
              <span className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${chip}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-lg font-bold text-slate-900">{title}</span>
                <span className="mt-0.5 block text-sm text-slate-700 leading-relaxed">{text}</span>
              </span>
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-slate-700">
          Already have an account?{' '}
          <Link to="/login" className={authLink}>
            Sign in
          </Link>
        </p>
      </div>
    )
  }

  // ── Step 2: Registration form ─────────────────────────────────────────────

  const isHost = role === 'AGENCY'

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setRole(null)}
        className="mb-3 -ml-2 px-2 inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-teal-800 hover:text-teal-950"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Change account type
      </button>
      <AuthHeading title={isHost ? 'Create a host account' : 'Create your account'} className="mb-6">
        {isHost ? 'Set up the profile guests will see on your listings.' : 'Start booking stays and trips.'}
      </AuthHeading>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <AuthField
          id="name"
          label="Full name"
          icon={User}
          type="text"
          autoComplete="name"
          placeholder="Your name"
          error={errors.name?.message}
          {...register('name')}
        />

        {isHost && (
          <AuthField
            id="agencyName"
            label="Host or agency name"
            icon={Briefcase}
            type="text"
            placeholder="Name shown on your listings"
            error={errors.agencyName?.message}
            {...register('agencyName')}
          />
        )}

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

        <AuthField
          id="phone"
          label={
            <>
              Phone <span className="font-normal text-slate-600">(optional)</span>
            </>
          }
          icon={Phone}
          type="tel"
          autoComplete="tel"
          placeholder="+880 1XXX XXXXXX"
          {...register('phone')}
        />

        <div>
          <PasswordField
            id="password"
            label="Password"
            icon={Lock}
            autoComplete="new-password"
            placeholder="8+ characters, 1 uppercase, 1 number"
            error={errors.password?.message}
            {...register('password', {
              onChange: (e) => setPasswordValue(e.target.value),
            })}
          />
          {(watchedPassword || passwordValue) && strength.label && (
            <div className="mt-2" aria-live="polite">
              <div className="flex gap-1 mb-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${i <= strength.score ? strength.color : 'bg-slate-200'}`}
                  />
                ))}
              </div>
              <p className="text-sm text-slate-700">
                Strength: <span className="font-bold text-slate-900">{strength.label}</span>
              </p>
            </div>
          )}
        </div>

        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <div className="flex items-start gap-1">
          <input
            id="terms"
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            className="mt-2.5 ml-2.5 h-5 w-5 flex-shrink-0 rounded border-slate-400 accent-teal-700 cursor-pointer"
          />
          <label htmlFor="terms" className="text-sm text-slate-800 leading-snug py-2.5 pl-2">
            I agree to the{' '}
            <Link to="/terms" target="_blank" className="font-bold text-teal-800 underline underline-offset-2">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" target="_blank" className="font-bold text-teal-800 underline underline-offset-2">
              Privacy Policy
            </Link>
          </label>
        </div>

        {formError && <FormAlert>{formError}</FormAlert>}

        <SubmitButton loading={isLoading} loadingText="Creating account…" icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}>
          Create account
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-700">
        Already have an account?{' '}
        <Link to="/login" className={authLink}>
          Sign in
        </Link>
      </p>
    </div>
  )
}
