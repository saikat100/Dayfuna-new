import { useState, useRef, useEffect, FormEvent } from 'react'
import {
  Building2,
  CheckCircle,
  AlertCircle,
  Camera,
  Shield,
  ShieldCheck,
  Calendar,
  Hash,
  Globe,
  Mail,
  Phone,
  MapPin,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { updateAgency } from '@/api/agency.api'
import type { Agency } from '@/types'
import { formatDate, cn } from '@/lib/utils'
import apiClient from '@/api/client'

// ─── Toast ─────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error'
interface ToastState { type: ToastType; message: string }

function Toast({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'fixed bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 flex items-center gap-3 rounded-xl px-4 py-3 shadow-elevated border text-sm font-semibold sm:max-w-sm',
        toast.type === 'success'
          ? 'bg-parrot-50 border-parrot-300 text-parrot-900'
          : 'bg-red-50 border-red-200 text-red-800'
      )}
    >
      {toast.type === 'success' ? (
        <CheckCircle className="w-4 h-4 text-parrot-700 flex-shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button onClick={onDismiss} aria-label="Dismiss message" className="ml-2 w-11 h-11 -my-2 -mr-2 flex items-center justify-center opacity-70 hover:opacity-100 transition-opacity">
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Image Upload ─────────────────────────────────────────────────────────────

function ImageUpload({
  label,
  currentUrl,
  fallbackIcon,
  onChange,
  shape,
  uploadEndpoint,
  uploadField,
}: {
  label: string
  currentUrl?: string
  fallbackIcon: React.ElementType
  onChange: (url: string) => void
  shape: 'circle' | 'rect'
  uploadEndpoint: string
  uploadField: string
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | undefined>(currentUrl)
  const FallbackIcon = fallbackIcon

  useEffect(() => {
    setPreview(currentUrl)
  }, [currentUrl])

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const local = URL.createObjectURL(file)
    setPreview(local)
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append(uploadField, file)
      const res = await apiClient.post<{ data: { url: string } }>(uploadEndpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const uploaded = res.data?.data?.url ?? local
      onChange(uploaded)
      setPreview(uploaded)
    } catch {
      setPreview(currentUrl)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2">
      <p className="block text-sm font-medium text-slate-800">{label}</p>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        aria-label={preview ? `Replace ${label}` : `Upload ${label}`}
        className={cn(
          'relative overflow-hidden cursor-pointer border-2 border-dashed border-teal-300 hover:border-teal-600 transition-colors flex items-center justify-center bg-teal-50',
          shape === 'circle' ? 'w-24 h-24 rounded-full' : 'w-full h-36 rounded-xl'
        )}
      >
        {preview ? (
          <img
            src={preview}
            alt={label}
            className={cn(
              'w-full h-full object-cover',
              shape === 'circle' ? 'rounded-full' : 'rounded-xl'
            )}
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-600">
            <FallbackIcon className="w-8 h-8" />
            <span className="text-xs text-center px-2">Upload {label}</span>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="w-5 h-5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin inline-block" />
          </div>
        )}
        <span className="absolute bottom-1 right-1 w-7 h-7 bg-white rounded-full border border-slate-200 flex items-center justify-center" aria-hidden="true">
          <Camera className="w-3.5 h-3.5 text-slate-600" />
        </span>
      </button>
      <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={handleFile} />
      {preview && (
        <button
          type="button"
          onClick={() => { setPreview(undefined); onChange('') }}
          className="min-h-[44px] px-1 text-sm text-red-700 hover:text-red-800 font-semibold underline underline-offset-2"
        >
          Remove
        </button>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AgencyProfile() {
  const { user } = useAuth()
  const agency = user?.agency

  const [toast, setToast] = useState<ToastState | null>(null)
  const showToast = (type: ToastType, message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  // Form state
  const [name, setName] = useState(agency?.name ?? '')
  const [description, setDescription] = useState(agency?.description ?? '')
  const [address, setAddress] = useState(agency?.address ?? '')
  const [city, setCity] = useState(agency?.city ?? '')
  const [country, setCountry] = useState(agency?.country ?? '')
  const [phone, setPhone] = useState(agency?.phone ?? '')
  const [email, setEmail] = useState(agency?.email ?? '')
  const [website, setWebsite] = useState(agency?.website ?? '')
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<{ name?: string }>({})

  // Media state
  const [logoUrl, setLogoUrl] = useState(agency?.logo ?? '')
  const [coverUrl, setCoverUrl] = useState(agency?.coverImage ?? '')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!name.trim()) errs.name = 'Name is required'
    if (Object.keys(errs).length) { setErrors(errs); return }
    if (!agency) return
    setErrors({})
    setSaving(true)
    try {
      await updateAgency(agency.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        address: address.trim() || undefined,
        city: city.trim() || undefined,
        country: country.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        website: website.trim() || undefined,
        ...(logoUrl ? { logo: logoUrl } : {}),
        ...(coverUrl ? { coverImage: coverUrl } : {}),
      })
      showToast('success', 'Profile updated.')
    } catch (err: any) {
      showToast('error', err?.response?.data?.message ?? 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader
        title="Host profile"
        description="What guests see on your public profile."
      />

      {/* Agency Info Form */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-600" />
            <h2 className="font-display text-lg font-bold text-teal-900">Profile details</h2>
          </div>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Host or agency name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              placeholder="e.g. Harbor View Stays"
              leftIcon={<Building2 className="w-4 h-4" />}
            />

            <Textarea
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Tell guests about you, your places or trips, and how you host…"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <Input
                  label="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address"
                  leftIcon={<MapPin className="w-4 h-4" />}
                />
              </div>
              <Input
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
              />
              <Input
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
              />
              <Input
                label="Phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                leftIcon={<Phone className="w-4 h-4" />}
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hello@yourbusiness.com"
                leftIcon={<Mail className="w-4 h-4" />}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://www.yourwebsite.com"
                  leftIcon={<Globe className="w-4 h-4" />}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" isLoading={saving} disabled={saving}>
                Save changes
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* Media */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-slate-600" />
            <h2 className="font-display text-lg font-bold text-teal-900">Logo and cover photo</h2>
          </div>
        </CardHeader>
        <CardBody className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <ImageUpload
              label="Logo"
              currentUrl={logoUrl}
              fallbackIcon={Building2}
              onChange={(url) => {
                setLogoUrl(url)
                if (agency) updateAgency(agency.id, { logo: url }).catch(() => {})
              }}
              shape="circle"
              uploadEndpoint="/agencies/logo"
              uploadField="logo"
            />
            <div className="flex-1">
              <ImageUpload
                label="Cover photo"
                currentUrl={coverUrl}
                fallbackIcon={Camera}
                onChange={(url) => {
                  setCoverUrl(url)
                  if (agency) updateAgency(agency.id, { coverImage: url }).catch(() => {})
                }}
                shape="rect"
                uploadEndpoint="/agencies/cover"
                uploadField="cover"
              />
            </div>
          </div>
          <p className="text-xs text-slate-600">
            Recommended: Logo 200×200px, Cover 1200×400px. Supported formats: JPG, PNG, WebP.
          </p>
        </CardBody>
      </Card>

      {/* Read-only Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-slate-600" />
            <h2 className="font-display text-lg font-bold text-teal-900">Account</h2>
          </div>
        </CardHeader>
        <CardBody className="space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-600">
              <ShieldCheck className="w-4 h-4" />
              Verification Status
            </div>
            {agency?.isVerified ? (
              <Badge variant="success">Verified</Badge>
            ) : (
              <Badge variant="warning">Awaiting verification</Badge>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="w-4 h-4" />
              Member since
            </div>
            <span className="font-medium text-slate-800">
              {agency?.createdAt ? formatDate(agency.createdAt) : '—'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-600">
              <Hash className="w-4 h-4" />
              Account ID
            </div>
            <span className="font-mono text-slate-700 text-xs">{agency?.id ?? '—'}</span>
          </div>

          {(agency as any)?.licenseNumber && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-600">
                <Hash className="w-4 h-4" />
                License Number
              </div>
              <span className="font-mono text-slate-700">{(agency as any).licenseNumber}</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-slate-600">Bookings</span>
            <span className="font-medium text-slate-800">{agency?.totalBookings ?? 0}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-600">Average rating</span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">{agency?.rating?.toFixed(1) ?? '—'}</span>
              <span className="text-slate-600 text-xs">({agency?.totalReviews ?? 0} reviews)</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Toast */}
      {toast && <Toast toast={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
