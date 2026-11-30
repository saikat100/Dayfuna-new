import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { UserRole } from '@/types'
import { AuthField, PasswordField, FormAlert, SubmitButton, AuthHeading, authLink } from '@/components/auth/AuthFields'

// ─── Schema ──────────────────────────────────────────────────────────────────

const loginSchema = z.object({
  email: z.email('Invalid email'),
  password: z.string().min(1, 'Password required'),
})

type LoginFormData = z.infer<typeof loginSchema>

// ─── Redirect map ─────────────────────────────────────────────────────────────

const redirectMap: Record<UserRole, string> = {
  ['ADMIN']: '/admin',
  ['AGENCY']: '/agency',
  ['USER']: '/dashboard',
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoading, user } = useAuth()

  // Guests sent here from a listing go back to it (with their dates) after signing in.
  const from = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from
  const returnTo =
    from?.pathname && from.pathname.startsWith('/') && !from.pathname.startsWith('//')
      ? `${from.pathname}${from.search ?? ''}`
      : null

  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setFormError(null)
    try {
      const role = await login(data.email, data.password)
      navigate(role === 'USER' && returnTo ? returnTo : (redirectMap[role] ?? '/'))
    } catch (err: unknown) {
      const message = (err as any)?.message
      const status = (err as any)?.status
      if (status === 401 || status === 404) {
        setFormError('Invalid email or password.')
      } else if (message) {
        setFormError(message)
      } else {
        setFormError('Login failed. Please try again.')
      }
    }
  }

  // If already logged in when the component mounts, redirect immediately.
  if (user) {
    navigate(user.role === 'USER' && returnTo ? returnTo : (redirectMap[user.role] ?? '/'), { replace: true })
    return null
  }

  return (
    <div className="w-full">
      <AuthHeading title="Welcome back">Sign in to your Dayfuna account</AuthHeading>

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

        <PasswordField
          id="password"
          label="Password"
          icon={Lock}
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          labelAside={
            <Link to="/forgot-password" className="text-sm font-bold text-teal-800 underline underline-offset-4 decoration-marigold-500 decoration-2 inline-flex items-center min-h-11">
              Forgot password?
            </Link>
          }
          {...register('password')}
        />

        {formError && <FormAlert>{formError}</FormAlert>}

        <SubmitButton loading={isLoading} loadingText="Signing in…">Sign in</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-700">
        New to Dayfuna?{' '}
        <Link to="/register" className={authLink}>
          Create an account
        </Link>
      </p>
    </div>
  )
}
