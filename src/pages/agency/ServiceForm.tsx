import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Trash2, ImageOff, Loader2 } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { getServiceById, createService, updateService } from '@/api/service.api'
import { getCategories } from '@/api/category.api'
import type { Service, ServiceCategory } from '@/types'
import type { PriceType, PropertyType } from '@/types'
import { cn } from '@/lib/utils'
import { AMENITIES, CANCELLATION_LABEL, CANCELLATION_TEXT, isStay, propertyTypeForCategory, PROPERTY_TYPE_LABEL } from '@/lib/stay'
import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import apiClient from '@/api/client'

// ─── Schema ────────────────────────────────────────────────────────────────────

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  categoryId: z.string().min(1, 'Category is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number({ error: 'Enter a price' }).positive('Price must be positive'),
  priceType: z.enum(['FIXED', 'STARTING_FROM', 'PER_PERSON', 'NEGOTIABLE', 'PER_NIGHT']),
  propertyType: z.string().optional(),
  address: z.string().max(300).optional(),
  city: z.string().max(100).optional(),
  area: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  latitude: z.number().min(-90, 'Latitude is between -90 and 90').max(90, 'Latitude is between -90 and 90').nullable().optional(),
  longitude: z.number().min(-180, 'Longitude is between -180 and 180').max(180, 'Longitude is between -180 and 180').nullable().optional(),
  maxGuests: z.number().int('Whole numbers only').positive('At least 1').max(100).nullable().optional(),
  bedrooms: z.number().int('Whole numbers only').min(0).max(100).nullable().optional(),
  beds: z.number().int('Whole numbers only').min(0).max(200).nullable().optional(),
  bathrooms: z.number().int('Whole numbers only').min(0).max(100).nullable().optional(),
  amenities: z.array(z.string()),
  checkInTime: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 14:00').optional(),
  checkOutTime: z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 12:00').optional(),
  minNights: z.number().int('Whole numbers only').min(1, 'At least 1 night').max(365).nullable().optional(),
  maxNights: z.number().int('Whole numbers only').min(1, 'At least 1 night').max(365).nullable().optional(),
  cleaningFee: z.number().min(0, 'Cannot be negative').nullable().optional(),
  houseRules: z.string().max(5000).optional(),
  cancellationPolicy: z.enum(['FLEXIBLE', 'MODERATE', 'STRICT']),
  currency: z.string().min(1, 'Currency is required').max(10),
  duration: z.number().int().positive().optional().nullable(),
  durationUnit: z.string().optional(),
  features: z.array(z.object({ value: z.string() })),
  requirements: z.array(z.object({ value: z.string() })),
  isActive: z.boolean(),
})

type FormValues = z.infer<typeof schema>

// ─── Select component (inline) ────────────────────────────────────────────────

interface SelectProps {
  label?: string
  error?: string
  value: string
  onChange: (v: string) => void
  options: readonly { label: string; value: string }[]
  placeholder?: string
  disabled?: boolean
}

function Select({ label, error, value, onChange, options, placeholder, disabled }: SelectProps) {
  const id = label?.toLowerCase().replace(/\s+/g, '-')
  const errId = id ? `${id}-error` : undefined
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-800 mb-1.5">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
        className={cn(
          'w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900 outline-none transition-all duration-150',
          'focus:ring-2 focus:ring-teal-600 focus:border-transparent',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-50',
          error && 'border-red-400 focus:ring-red-400'
        )}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p id={errId} role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  )
}

// ─── Thumbnail Upload ─────────────────────────────────────────────────────────

function ThumbnailUpload({
  currentUrl,
  onChange,
}: {
  currentUrl?: string
  onChange: (url: string) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | undefined>(currentUrl)

  useEffect(() => {
    setPreview(currentUrl)
  }, [currentUrl])

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const localUrl = URL.createObjectURL(file)
    setPreview(localUrl)
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await apiClient.post<{ data: { url: string } }>('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const uploaded = res.data?.data?.url ?? localUrl
      onChange(uploaded)
      setPreview(uploaded)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-3">
      <p className="block text-sm font-medium text-slate-800">Cover photo</p>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        aria-label={preview ? 'Replace cover photo' : 'Upload cover photo'}
        className="relative w-full h-48 rounded-xl border-2 border-dashed border-teal-300 overflow-hidden cursor-pointer hover:border-teal-600 transition-colors flex items-center justify-center bg-teal-50"
      >
        {preview ? (
          <img src={preview} alt="Cover photo preview" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-600">
            <ImageOff className="w-8 h-8" />
            <span className="text-sm font-medium">Upload a cover photo</span>
            <span className="text-xs">Guests see this first. Use a clear, bright photo.</span>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center" role="status" aria-label="Uploading">
            <Loader2 className="w-6 h-6 animate-spin text-teal-700" />
          </div>
        )}
      </button>
      <input
        ref={fileRef}
        type="file"
        className="hidden"
        accept="image/*"
        onChange={handleFile}
      />
      {preview && (
        <button
          type="button"
          onClick={() => {
            setPreview(undefined)
            onChange('')
            if (fileRef.current) fileRef.current.value = ''
          }}
          className="min-h-[44px] px-1 text-sm text-red-700 hover:text-red-800 font-semibold underline underline-offset-2"
        >
          Remove cover photo
        </button>
      )}
    </div>
  )
}

// ─── Dynamic List ─────────────────────────────────────────────────────────────

function DynamicList({
  label,
  fieldArray,
  fieldName,
  registerFn,
  placeholder,
}: {
  label: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fieldArray: any
  fieldName: 'features' | 'requirements'
  registerFn: ReturnType<typeof useForm<FormValues>>['register']
  placeholder?: string
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="block text-sm font-medium text-slate-800">{label}</p>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={() => fieldArray.append({ value: '' })}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Add
        </Button>
      </div>
      {fieldArray.fields.length === 0 ? (
        <p className="text-xs text-slate-600 italic">No {label.toLowerCase()} added yet.</p>
      ) : (
        <div className="space-y-2">
          {fieldArray.fields.map((field: { id: string }, index: number) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                {...registerFn(`${fieldName}.${index}.value` as any)}
                aria-label={`${label} item ${index + 1}`}
                placeholder={placeholder ?? `Enter ${label.toLowerCase().replace(/s$/, '')}…`}
                className="flex-1 min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent transition-all"
              />
              <button
                type="button"
                onClick={() => fieldArray.remove(index)}
                aria-label={`Remove ${label.toLowerCase()} item ${index + 1}`}
                className="w-11 h-11 flex items-center justify-center rounded-lg text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const PRICE_TYPE_OPTIONS = [
  { label: 'Fixed', value: 'FIXED' },
  { label: 'Starting From', value: 'STARTING_FROM' },
  { label: 'Per Person', value: 'PER_PERSON' },
  { label: 'Negotiable', value: 'NEGOTIABLE' },
] as const

const PACKAGE_PRICE_OPTIONS = [
  { label: 'Per person', value: 'PER_PERSON' },
  { label: 'Fixed price for the whole trip', value: 'FIXED' },
] as const

type PriceTypeOptionValue = FormValues['priceType']

function normalizePriceType(priceType?: PriceType | null): PriceTypeOptionValue {
  const all = ['FIXED', 'STARTING_FROM', 'PER_PERSON', 'NEGOTIABLE', 'PER_NIGHT']
  return (all.includes(priceType ?? '') ? priceType : 'FIXED') as PriceTypeOptionValue
}

const numOrNull = (v: unknown) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v))

export default function ServiceForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEdit = !!id

  const [thumbnailUrl, setThumbnailUrl] = useState<string | undefined>(undefined)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Categories
  const { data: categoriesResp, loading: catsLoading } = useApi<ServiceCategory[]>(
    () => getCategories(),
    { immediate: true }
  )
  const categories: ServiceCategory[] = categoriesResp ?? []

  // Existing service (edit mode)
  const { data: existingService, loading: serviceLoading } = useApi<Service | null>(
    () => (isEdit ? getServiceById(Number(id)) : Promise.resolve(null)),
    { immediate: isEdit, deps: [id] }
  )

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      categoryId: '',
      description: '',
      price: 0,
      priceType: 'FIXED',
      currency: 'BDT',
      duration: null,
      durationUnit: '',
      features: [],
      requirements: [],
      isActive: true,
      propertyType: '',
      address: '', city: '', area: '', country: 'Bangladesh',
      latitude: null, longitude: null,
      maxGuests: null, bedrooms: null, beds: null, bathrooms: null,
      amenities: [],
      checkInTime: '14:00', checkOutTime: '12:00',
      minNights: 1, maxNights: null, cleaningFee: 0,
      houseRules: '',
      cancellationPolicy: 'MODERATE',
    },
  })

  const categoryId = watch('categoryId')
  const propertyTypeValue = watch('propertyType') as PropertyType | ''
  const selectedCategory = categories.find((c) => String(c.id) === categoryId)
  const derivedType = propertyTypeForCategory(selectedCategory?.name)
  const type: PropertyType | null = (derivedType ?? (propertyTypeValue || null)) as PropertyType | null
  const stay = isStay({ propertyType: type })
  const isPackage = type === 'TRAVEL_PACKAGE'
  const savedService = existingService

  const featuresArray = useFieldArray({ control, name: 'features' })
  const requirementsArray = useFieldArray({ control, name: 'requirements' })

  // The category decides the property type, and with it how the price is quoted.
  useEffect(() => {
    if (!derivedType) return
    setValue('propertyType', derivedType)
    if (derivedType === 'APARTMENT' || derivedType === 'HOUSE' || derivedType === 'HOTEL_ROOM') setValue('priceType', 'PER_NIGHT')
    else if (derivedType === 'TRAVEL_PACKAGE') {
      const cur = getValues('priceType')
      if (cur !== 'PER_PERSON' && cur !== 'FIXED') setValue('priceType', 'PER_PERSON')
    }
  }, [derivedType, setValue, getValues])

  // Prefill on edit
  useEffect(() => {
    if (existingService) {
      reset({
        title: existingService.title ?? '',
        categoryId: String(existingService.categoryId ?? ''),
        description: existingService.description ?? '',
        price: existingService.price ?? 0,
        priceType: normalizePriceType(existingService.priceType),
        currency: existingService.currency ?? 'USD',
        duration: existingService.duration ?? null,
        durationUnit: existingService.durationUnit ?? '',
        features: (existingService.features ?? []).map((v: string) => ({ value: v })),
        requirements: (existingService.requirements ?? []).map((v: string) => ({ value: v })),
        isActive: existingService.isActive ?? true,
        propertyType: existingService.propertyType ?? '',
        address: existingService.address ?? '',
        city: existingService.city ?? '',
        area: existingService.area ?? '',
        country: existingService.country ?? 'Bangladesh',
        latitude: existingService.latitude ?? null,
        longitude: existingService.longitude ?? null,
        maxGuests: existingService.maxGuests ?? null,
        bedrooms: existingService.bedrooms ?? null,
        beds: existingService.beds ?? null,
        bathrooms: existingService.bathrooms ?? null,
        amenities: existingService.amenities ?? [],
        checkInTime: existingService.checkInTime ?? '',
        checkOutTime: existingService.checkOutTime ?? '',
        minNights: existingService.minNights ?? 1,
        maxNights: existingService.maxNights ?? null,
        cleaningFee: Number(existingService.cleaningFee ?? 0),
        houseRules: existingService.houseRules ?? '',
        cancellationPolicy: existingService.cancellationPolicy ?? 'MODERATE',
      })
      setThumbnailUrl(existingService.thumbnail ?? undefined)
    }
  }, [existingService, reset])

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const payload = {
        title: values.title,
        categoryId: Number(values.categoryId),
        description: values.description,
        price: values.price,
        priceType: values.priceType,
        currency: values.currency,
        duration: values.duration ?? undefined,
        durationUnit: values.durationUnit || undefined,
        features: values.features.map((f) => f.value).filter(Boolean),
        requirements: values.requirements.map((r) => r.value).filter(Boolean),
        isActive: values.isActive,
        ...(thumbnailUrl ? { thumbnail: thumbnailUrl } : {}),
        ...(type
          ? {
              propertyType: type,
              address: values.address?.trim() || null,
              city: values.city?.trim() || null,
              area: values.area?.trim() || null,
              country: values.country?.trim() || null,
              latitude: values.latitude ?? null,
              longitude: values.longitude ?? null,
              maxGuests: values.maxGuests ?? null,
              cancellationPolicy: values.cancellationPolicy,
            }
          : {}),
        ...(stay
          ? {
              bedrooms: values.bedrooms ?? null,
              beds: values.beds ?? null,
              bathrooms: values.bathrooms ?? null,
              amenities: values.amenities,
              checkInTime: values.checkInTime || null,
              checkOutTime: values.checkOutTime || null,
              minNights: values.minNights ?? 1,
              maxNights: values.maxNights ?? null,
              cleaningFee: values.cleaningFee ?? 0,
              houseRules: values.houseRules?.trim() || null,
            }
          : {}),
      }

      if (isEdit) {
        await updateService(Number(id), payload as never)
      } else {
        await createService(payload as never)
      }

      navigate('/agency/services')
    } catch (err: any) {
      setSubmitError(err?.response?.data?.message ?? 'Could not save the listing. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const loading = (isEdit && serviceLoading) || catsLoading

  if (loading) {
    return (
      <div className="max-w-2xl space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-slate-100 rounded" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={isEdit ? 'Edit listing' : 'New listing'}
        description={isEdit ? 'Update the details guests see on your listing.' : 'Add an apartment, house, hotel or travel package for guests to book.'}
      />
      {isEdit && savedService && isStay(savedService) && (
        <Link
          to={`/agency/services/${savedService.id}/availability`}
          className="inline-flex items-center gap-2 min-h-11 px-4 rounded-xl border-2 border-teal-600/40 bg-white text-teal-800 text-sm font-bold hover:bg-teal-50"
        >
          <CalendarDays className="w-4 h-4" aria-hidden="true" />
          Manage availability
        </Link>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold text-teal-900">About the listing</h2>
          </CardHeader>
          <CardBody className="space-y-5">
            <Input
              label="Title"
              placeholder="e.g. Cozy 2-Bedroom Apartment in Gulshan"
              error={errors.title?.message}
              {...register('title')}
            />

            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => (
                <Select
                  label="Category"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select a category…"
                  error={errors.categoryId?.message}
                  options={categories.map((c) => ({ label: c.name, value: String(c.id) }))}
                />
              )}
            />

            <Textarea
              label="Description"
              helperText="Plain words work best. At least 10 characters."
              placeholder="Describe the place or trip: what guests get, where it is, who it suits…"
              rows={5}
              error={errors.description?.message}
              {...register('description')}
            />
          </CardBody>
        </Card>

        {/* Property type (follows the category) */}
        {selectedCategory && !derivedType && (
          <Card>
            <CardBody>
              <Controller
                name="propertyType"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Property type"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    placeholder="Select a type..."
                    options={(Object.keys(PROPERTY_TYPE_LABEL) as PropertyType[]).map((t) => ({ label: PROPERTY_TYPE_LABEL[t], value: t }))}
                  />
                )}
              />
            </CardBody>
          </Card>
        )}

        {/* Place */}
        {type && (
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">{isPackage ? 'Where the trip is' : 'Where the place is'}</h2>
            </CardHeader>
            <CardBody className="space-y-5">
              <Input label="Address" placeholder="House 12, Road 5, Gulshan 2" error={errors.address?.message} {...register('address')} />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input label="Area" placeholder="Gulshan" error={errors.area?.message} {...register('area')} />
                <Input label="City" placeholder="Dhaka" error={errors.city?.message} {...register('city')} />
                <Input label="Country" error={errors.country?.message} {...register('country')} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Latitude (optional)"
                  helperText="Used for the Open in Maps link on your listing."
                  type="number"
                  step="any"
                  placeholder="23.7925"
                  error={errors.latitude?.message}
                  {...register('latitude', { setValueAs: numOrNull })}
                />
                <Input
                  label="Longitude (optional)"
                  type="number"
                  step="any"
                  placeholder="90.4078"
                  error={errors.longitude?.message}
                  {...register('longitude', { setValueAs: numOrNull })}
                />
              </div>
            </CardBody>
          </Card>
        )}

        {/* Capacity */}
        {type && (
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">{isPackage ? 'Group size' : 'Space'}</h2>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Input label={isPackage ? 'Max people' : 'Max guests'} type="number" min="1" error={errors.maxGuests?.message} {...register('maxGuests', { setValueAs: numOrNull })} />
                {stay && (
                  <>
                    <Input label="Bedrooms" type="number" min="0" error={errors.bedrooms?.message} {...register('bedrooms', { setValueAs: numOrNull })} />
                    <Input label="Beds" type="number" min="0" error={errors.beds?.message} {...register('beds', { setValueAs: numOrNull })} />
                    <Input label="Bathrooms" type="number" min="0" error={errors.bathrooms?.message} {...register('bathrooms', { setValueAs: numOrNull })} />
                  </>
                )}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Pricing */}
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold text-teal-900">Pricing</h2>
          </CardHeader>
          <CardBody className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label={stay ? 'Price per night' : 'Price'}
                helperText={stay ? 'What a guest pays for one night.' : 'The amount guests see on the listing.'}
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                error={errors.price?.message}
                {...register('price', { valueAsNumber: true })}
              />
              <Input
                label="Currency"
                helperText="Currency code, e.g. BDT or USD."
                placeholder="BDT"
                error={errors.currency?.message}
                {...register('currency')}
              />
            </div>

            {stay && (
              <Input
                label="Cleaning fee"
                helperText="Charged once per booking, on top of the nights. Use 0 for none."
                type="number"
                step="0.01"
                min="0"
                error={errors.cleaningFee?.message}
                {...register('cleaningFee', { setValueAs: numOrNull })}
              />
            )}

            {!stay && (
              <Controller
                name="priceType"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Price type"
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.priceType?.message}
                    options={isPackage ? PACKAGE_PRICE_OPTIONS : PRICE_TYPE_OPTIONS}
                  />
                )}
              />
            )}
          </CardBody>
        </Card>

        {/* Stay rules */}
        {stay && (
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">Stay rules</h2>
            </CardHeader>
            <CardBody className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <Input label="Check-in from" type="time" error={errors.checkInTime?.message} {...register('checkInTime')} />
                <Input label="Check-out by" type="time" error={errors.checkOutTime?.message} {...register('checkOutTime')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Minimum nights" type="number" min="1" error={errors.minNights?.message} {...register('minNights', { setValueAs: numOrNull })} />
                <Input
                  label="Maximum nights"
                  helperText="Leave empty for no limit."
                  type="number"
                  min="1"
                  error={errors.maxNights?.message}
                  {...register('maxNights', { setValueAs: numOrNull })}
                />
              </div>
              <Textarea
                label="House rules"
                helperText="One rule per line. Guests read these before they book."
                rows={5}
                placeholder={'No smoking indoors.\nQuiet hours 10 PM to 7 AM.'}
                error={errors.houseRules?.message}
                {...register('houseRules')}
              />
            </CardBody>
          </Card>
        )}

        {/* Amenities */}
        {stay && (
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">Amenities</h2>
            </CardHeader>
            <CardBody>
              <Controller
                name="amenities"
                control={control}
                render={({ field }) => (
                  <fieldset>
                    <legend className="text-sm text-slate-700 mb-2">Tick everything guests can use.</legend>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4">
                      {AMENITIES.map(({ key, label, Icon }) => {
                        const on = field.value.includes(key)
                        return (
                          <label key={key} className="flex items-center gap-2.5 cursor-pointer min-h-11">
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() => field.onChange(on ? field.value.filter((k: string) => k !== key) : [...field.value, key])}
                              className="w-5 h-5 rounded accent-teal-700 flex-shrink-0"
                            />
                            <Icon className="w-4 h-4 text-teal-700 flex-shrink-0" aria-hidden="true" />
                            <span className="text-sm text-slate-800">{label}</span>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                )}
              />
            </CardBody>
          </Card>
        )}

        {/* Cancellation */}
        {type && (
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">Cancellation policy</h2>
            </CardHeader>
            <CardBody>
              <Controller
                name="cancellationPolicy"
                control={control}
                render={({ field }) => (
                  <fieldset>
                    <legend className="sr-only">Cancellation policy</legend>
                    {(['FLEXIBLE', 'MODERATE', 'STRICT'] as const).map((p) => (
                      <label key={p} className="flex items-start gap-3 cursor-pointer min-h-11 py-2">
                        <input
                          type="radio"
                          name="cancellationPolicy"
                          checked={field.value === p}
                          onChange={() => field.onChange(p)}
                          className="w-5 h-5 mt-0.5 accent-teal-700 flex-shrink-0"
                        />
                        <span className="text-sm text-slate-800">
                          <span className="font-bold">{CANCELLATION_LABEL[p]}.</span> {CANCELLATION_TEXT[p]}
                        </span>
                      </label>
                    ))}
                  </fieldset>
                )}
              />
            </CardBody>
          </Card>
        )}

        {/* Duration */}
        {!stay && (
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-bold text-teal-900">Length of stay or trip (optional)</h2>
            </CardHeader>
            <CardBody className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Length"
                  type="number"
                  min="1"
                  placeholder="e.g. 7"
                  error={errors.duration?.message}
                  {...register('duration', { valueAsNumber: true, setValueAs: (v) => (v === '' ? null : Number(v)) })}
                />
                <Input
                  label="Unit"
                  placeholder="e.g. nights, days"
                  error={errors.durationUnit?.message}
                  {...register('durationUnit')}
                />
              </div>
            </CardBody>
          </Card>
        )}

        {/* Highlights & house rules */}
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold text-teal-900">Features & Requirements</h2>
          </CardHeader>
          <CardBody className="space-y-6">
            <DynamicList
              label="Highlights"
              fieldArray={featuresArray}
              fieldName="features"
              registerFn={register}
              placeholder="e.g. Air conditioning, Wi-Fi, breakfast included"
            />
            <div className="border-t border-slate-100" />
            <DynamicList
              label="Rules and requirements"
              fieldArray={requirementsArray}
              fieldName="requirements"
              registerFn={register}
              placeholder="e.g. No smoking, ID at check-in"
            />
          </CardBody>
        </Card>

        {/* Media */}
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold text-teal-900">Photo</h2>
          </CardHeader>
          <CardBody>
            <ThumbnailUpload currentUrl={thumbnailUrl} onChange={setThumbnailUrl} />
          </CardBody>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader>
            <h2 className="font-display text-lg font-bold text-teal-900">Settings</h2>
          </CardHeader>
          <CardBody>
            <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                className="w-5 h-5 rounded border-slate-300 text-teal-700 focus:ring-teal-600 cursor-pointer"
                {...register('isActive')}
              />
              <span className="text-sm font-medium text-slate-800">
                Listing is active (visible to guests)
              </span>
            </label>
          </CardBody>
        </Card>

        {/* Error */}
        {submitError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {submitError}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/agency/services')}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting} disabled={submitting}>
            {isEdit ? 'Save changes' : 'Create listing'}
          </Button>
        </div>
      </form>
    </div>
  )
}
