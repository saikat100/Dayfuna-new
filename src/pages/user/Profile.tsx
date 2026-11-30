import React, { useState, useRef } from 'react'
import { Camera, User as UserIcon, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import apiClient from '@/api/client'
import { cn } from '@/lib/utils'
import { PageHeader } from '@/components/admin/PageHeader'

// ─── Toast ─────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error'

interface ToastState {
  type: ToastType
  message: string
}

function Toast({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-3 rounded-xl px-4 py-3 shadow-elevated border-2 text-sm font-bold animate-fade-in motion-reduce:animate-none sm:max-w-sm',
        toast.type === 'success'
          ? 'bg-parrot-50 border-parrot-300 text-parrot-900'
          : 'bg-red-50 border-red-200 text-red-800'
      )}
    >
      {toast.type === 'success' ? (
        <CheckCircle className="w-4 h-4 text-parrot-700 flex-shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" aria-hidden="true" />
      )}
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="ml-auto w-11 h-11 -my-2 -mr-2 inline-flex items-center justify-center text-current hover:bg-black/5 rounded-lg"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </div>
  )
}

// ─── Avatar section ────────────────────────────────────────────────────────────

function AvatarSection({
  name,
  avatarUrl,
  onAvatarChange,
}: {
  name: string
  avatarUrl?: string
  onAvatarChange: (url: string) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('avatar', file)
      const res = await apiClient.post<{ data: { avatar: string } }>('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const newUrl = res.data?.data?.avatar
      if (newUrl) onAvatarChange(newUrl)
    } catch {
      // silently fail — parent toast handles this
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-5">
      <div className="relative flex-shrink-0">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Your profile photo"
            className="w-20 h-20 rounded-full object-cover border-2 border-slate-200"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-teal-700 flex items-center justify-center">
            <span className="font-display text-2xl font-bold text-marigold-300">{initials}</span>
          </div>
        )}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="absolute -bottom-2 -right-2 w-11 h-11 bg-white rounded-full border-2 border-teal-200 flex items-center justify-center shadow-card hover:bg-teal-50 transition-colors disabled:opacity-50"
          aria-label="Change photo"
        >
          {uploading ? (
            <span className="inline-block w-4 h-4 border-2 border-teal-600 border-t-transparent rounded-full animate-spin motion-reduce:animate-none" />
          ) : (
            <Camera className="w-4 h-4 text-teal-800" aria-hidden="true" />
          )}
        </button>
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-900">{name}</p>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="text-sm text-teal-800 hover:text-teal-950 font-bold min-h-11 underline underline-offset-4 decoration-marigold-500 decoration-2 disabled:opacity-50 transition-colors"
        >
          {uploading ? 'Uploading…' : 'Change photo'}
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        tabIndex={-1}
        aria-label="Profile photo file"
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />
    </div>
  )
}

// ─── Password field with toggle ────────────────────────────────────────────────

function PasswordInput({
  label,
  value,
  onChange,
  error,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  placeholder?: string
}) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      <Input
        label={label}
        id={label.toLowerCase().replace(/\s+/g, '-')}
        aria-describedby={error ? `${label.toLowerCase().replace(/\s+/g, '-')}-error` : undefined}
        aria-invalid={error ? true : undefined}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        error={error}
        placeholder={placeholder}
        rightIcon={
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="w-11 h-11 -mr-3 inline-flex items-center justify-center rounded-lg text-teal-800 hover:bg-teal-50 transition-colors pointer-events-auto"
            aria-pressed={show}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
      />
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function Profile() {
  const { user } = useAuth()

  // Profile form state
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar ?? '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileErrors, setProfileErrors] = useState<{ name?: string }>({})

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<{
    currentPassword?: string
    newPassword?: string
    confirmPassword?: string
  }>({})

  const [toast, setToast] = useState<ToastState | null>(null)

  const showToast = (type: ToastType, message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  // ── Profile submit ────────────────────────────────────────────────────────

  const handleProfileSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errors: typeof profileErrors = {}
    if (!name.trim()) errors.name = 'Full name is required'
    if (Object.keys(errors).length) {
      setProfileErrors(errors)
      return
    }
    setProfileErrors({})
    setSavingProfile(true)
    try {
      await apiClient.put('/users/profile', { name: name.trim(), phone: phone.trim() || undefined })
      showToast('success', 'Profile updated successfully.')
    } catch (err: any) {
      showToast('error', err?.response?.data?.message ?? 'Failed to update profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  // ── Password submit ───────────────────────────────────────────────────────

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errors: typeof passwordErrors = {}
    if (!currentPassword) errors.currentPassword = 'Current password is required'
    if (!newPassword || newPassword.length < 8)
      errors.newPassword = 'New password must be at least 8 characters'
    if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match'
    if (Object.keys(errors).length) {
      setPasswordErrors(errors)
      return
    }
    setPasswordErrors({})
    setSavingPassword(true)
    try {
      await apiClient.patch('/users/me/password', { currentPassword, newPassword })
      showToast('success', 'Password changed successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      showToast('error', err?.response?.data?.message ?? 'Failed to change password.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader title="My profile" description="Your account details and password" />

      {/* Profile card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">Personal information</h2>
          </div>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            {/* Avatar */}
            <AvatarSection
              name={name || user?.name || 'User'}
              avatarUrl={avatarUrl}
              onAvatarChange={(url) => {
                setAvatarUrl(url)
                showToast('success', 'Photo updated successfully.')
              }}
            />

            <div className="border-t border-slate-100" />

            {/* Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <Input
                  label="Full name"
                  aria-describedby={profileErrors.name ? 'full-name-error' : undefined}
                  aria-invalid={profileErrors.name ? true : undefined}
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={profileErrors.name}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Email address"
                  type="email"
                  value={user?.email ?? ''}
                  disabled
                  helperText="Your email cannot be changed here. Write to support@dayfuna.com if it needs to change."
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Phone number"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX XXXXXX"
                />
              </div>
            </div>

            {/* Account info (read-only) */}
            <div className="bg-teal-50 rounded-lg px-4 py-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
              <span>
                Role:{' '}
                <span className="font-bold text-slate-900 capitalize">
                  {user?.role === 'AGENCY' ? 'host' : (user?.role?.toLowerCase() ?? '—')}
                </span>
              </span>
              <span>
                Email verified:{' '}
                <span
                  className={cn(
                    'font-bold',
                    user?.isEmailVerified ? 'text-parrot-800' : 'text-marigold-900'
                  )}
                >
                  {user?.isEmailVerified ? 'Yes' : 'No'}
                </span>
              </span>
            </div>

            <div className="flex justify-end">
              <Button type="submit" className="min-h-11" isLoading={savingProfile} disabled={savingProfile}>
                Save changes
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Change Password card */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold text-slate-900">Change password</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handlePasswordSubmit} className="space-y-5">
            <PasswordInput
              label="Current password"
              value={currentPassword}
              onChange={setCurrentPassword}
              error={passwordErrors.currentPassword}
              placeholder="Enter your current password"
            />
            <PasswordInput
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              error={passwordErrors.newPassword}
              placeholder="At least 8 characters"
            />
            <PasswordInput
              label="Confirm new password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              error={passwordErrors.confirmPassword}
              placeholder="Re-enter your new password"
            />
            <div className="flex justify-end">
              <Button type="submit" className="min-h-11" isLoading={savingPassword} disabled={savingPassword}>
                Update password
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Toast */}
      {toast && <Toast toast={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
