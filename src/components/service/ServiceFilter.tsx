import { useState, useId, useEffect } from 'react'
import { Star, SlidersHorizontal, X } from 'lucide-react'
import type { ServiceCategory } from '@/types'
import { PaintedFrame } from '@/components/frame/PaintedFrame'
import { DateRangePicker } from '@/components/calendar/DateRangePicker'
import { cn } from '@/lib/utils'
import { hasActiveFilters, type ListingFilters as FilterState } from '@/lib/listingFilters'
import { AMENITIES, propertyTypeForCategory } from '@/lib/stay'

const FILTER_AMENITIES = ['wifi', 'ac', 'kitchen', 'parking', 'generator', 'lift', 'balcony', 'pool', 'breakfast', 'tv', 'washing_machine', 'security']
  .map((k) => AMENITIES.find((a) => a.key === k)!)

const CITY_SUGGESTIONS = ['Dhaka', 'Chattogram', "Cox's Bazar", 'Sylhet', 'Khulna', 'Rajshahi', 'Bandarban', 'Rangamati', 'Sreemangal', 'Gazipur']

interface ServiceFilterProps {
  filters: FilterState
  onChange: (filters: FilterState) => void
  onReset: () => void
  categories: ServiceCategory[]
}

const fieldClass =
  'w-full min-h-11 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 bg-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600'

function useIsDesktop() {
  const query = '(min-width: 1024px)'
  const [match, setMatch] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : true))
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatch(mq.matches)
    mq.addEventListener('change', onChange)
    onChange()
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return match
}

export function ServiceFilter({ filters, onChange, onReset, categories }: ServiceFilterProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const panelId = useId()

  const handleChange = (key: keyof FilterState, value: string | undefined) => {
    onChange({ ...filters, [key]: value })
  }

  const active = hasActiveFilters(filters)

  // The city is applied when the field loses focus or Enter is pressed, not on every key.
  const [cityDraft, setCityDraft] = useState(filters.city ?? '')
  useEffect(() => { setCityDraft(filters.city ?? '') }, [filters.city])
  const commitCity = () => {
    const v = cityDraft.trim()
    if (v !== (filters.city ?? '')) handleChange('city', v || undefined)
  }

  const chosenAmenities = (filters.amenities ?? '').split(',').filter(Boolean)
  const toggleAmenity = (key: string) => {
    const next = chosenAmenities.includes(key) ? chosenAmenities.filter((a) => a !== key) : [...chosenAmenities, key]
    handleChange('amenities', next.length ? next.join(',') : undefined)
  }

  const pickCategory = (cat: ServiceCategory | null) => {
    onChange({
      ...filters,
      categoryId: cat ? String(cat.id) : undefined,
      propertyType: cat ? propertyTypeForCategory(cat.name) ?? undefined : undefined,
    })
  }
  const typeKnown = (cat: ServiceCategory) => !filters.categoryId && !!filters.propertyType && propertyTypeForCategory(cat.name) === filters.propertyType

  const content = (
    <div className="flex flex-col gap-5">
      <fieldset>
        <legend className="font-display text-base font-bold text-teal-900 mb-2">Dates</legend>
        <DateRangePicker
          checkIn={filters.checkIn ?? null}
          checkOut={filters.checkOut ?? null}
          onChange={(ci, co) => onChange({ ...filters, checkIn: ci ?? undefined, checkOut: co ?? undefined })}
          title="Choose your dates"
        />
        <p className="text-xs text-slate-700 mt-1.5">Only places free on every night of your stay are shown.</p>
        {filters.checkIn && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, checkIn: undefined, checkOut: undefined })}
            className="mt-1 min-h-11 text-sm font-bold text-teal-800 underline underline-offset-4 decoration-marigold-500 decoration-2"
          >
            Clear dates
          </button>
        )}
      </fieldset>

      <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4">
        <div>
          <label htmlFor={`${panelId}-guests`} className="font-display text-base font-bold text-teal-900 mb-2 block">Guests</label>
          <select
            id={`${panelId}-guests`}
            value={filters.minGuests ?? ''}
            onChange={(e) => handleChange('minGuests', e.target.value || undefined)}
            className={fieldClass}
          >
            <option value="">Any</option>
            {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
              <option key={n} value={n}>{n}{n === 12 ? '+' : ''} {n === 1 ? 'guest' : 'guests'}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${panelId}-beds`} className="font-display text-base font-bold text-teal-900 mb-2 block">Bedrooms</label>
          <select
            id={`${panelId}-beds`}
            value={filters.bedrooms ?? ''}
            onChange={(e) => handleChange('bedrooms', e.target.value || undefined)}
            className={fieldClass}
          >
            <option value="">Any</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n}{n === 5 ? '+' : ''} {n === 1 ? 'bedroom' : 'bedrooms'}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <label htmlFor={`${panelId}-city`} className="font-display text-base font-bold text-teal-900 mb-2 block">City</label>
        <input
          id={`${panelId}-city`}
          list={`${panelId}-cities`}
          type="text"
          value={cityDraft}
          placeholder="Any city"
          autoComplete="off"
          onChange={(e) => {
            setCityDraft(e.target.value)
            // picking a suggestion from the list applies straight away
            if (CITY_SUGGESTIONS.includes(e.target.value)) handleChange('city', e.target.value)
          }}
          onBlur={commitCity}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commitCity() } }}
          className={fieldClass}
        />
        <datalist id={`${panelId}-cities`}>
          {CITY_SUGGESTIONS.map((c) => <option key={c} value={c} />)}
        </datalist>
      </div>

      <fieldset className="border-t border-slate-200 pt-4 [&>legend]:float-left [&>legend]:w-full [&>legend+*]:clear-both">
        <legend className="font-display text-base font-bold text-teal-900 mb-2">Type of place</legend>
        <div className="flex flex-col">
          <label className="flex items-center gap-3 cursor-pointer min-h-11">
            <input
              type="radio"
              name="category"
              value=""
              checked={!filters.categoryId && !filters.propertyType}
              onChange={() => pickCategory(null)}
              className="w-5 h-5 accent-teal-700"
            />
            <span className="text-sm text-slate-800">All listings</span>
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-3 cursor-pointer min-h-11">
              <input
                type="radio"
                name="category"
                value={cat.id}
                checked={filters.categoryId === String(cat.id) || typeKnown(cat)}
                onChange={() => pickCategory(cat)}
                className="w-5 h-5 accent-teal-700"
              />
              <span className="text-sm text-slate-800 flex-1 truncate">{cat.name}</span>
              {cat._count !== undefined && (
                <span className="text-xs text-slate-600 ml-auto">{cat._count.services}</span>
              )}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-slate-200 pt-4 [&>legend]:float-left [&>legend]:w-full [&>legend+*]:clear-both">
        <legend className="font-display text-base font-bold text-teal-900 mb-2">Price</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${panelId}-min`} className="text-xs font-semibold text-slate-700 mb-1 block">
              Min
            </label>
            <input
              id={`${panelId}-min`}
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="0"
              value={filters.minPrice ?? ''}
              onChange={(e) => handleChange('minPrice', e.target.value || undefined)}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor={`${panelId}-max`} className="text-xs font-semibold text-slate-700 mb-1 block">
              Max
            </label>
            <input
              id={`${panelId}-max`}
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Any"
              value={filters.maxPrice ?? ''}
              onChange={(e) => handleChange('maxPrice', e.target.value || undefined)}
              className={fieldClass}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="border-t border-slate-200 pt-4 [&>legend]:float-left [&>legend]:w-full [&>legend+*]:clear-both">
        <legend className="font-display text-base font-bold text-teal-900 mb-1">Amenities</legend>
        <p className="text-xs text-slate-700 mb-1">Places must have all you tick.</p>
        <div className="grid grid-cols-2 gap-x-3">
          {FILTER_AMENITIES.map((a) => (
            <label key={a.key} className="flex items-center gap-2.5 cursor-pointer min-h-11">
              <input
                type="checkbox"
                checked={chosenAmenities.includes(a.key)}
                onChange={() => toggleAmenity(a.key)}
                className="w-5 h-5 rounded accent-teal-700 flex-shrink-0"
              />
              <span className="text-sm text-slate-800">{a.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-slate-200 pt-4 [&>legend]:float-left [&>legend]:w-full [&>legend+*]:clear-both">
        <legend className="font-display text-base font-bold text-teal-900 mb-2">Minimum rating</legend>
        <div className="flex items-center">
          {[1, 2, 3, 4, 5].map((star) => {
            const selected = Number(filters.rating ?? 0) >= star
            return (
              <button
                key={star}
                type="button"
                onClick={() =>
                  handleChange('rating', filters.rating === String(star) ? undefined : String(star))
                }
                aria-pressed={filters.rating === String(star)}
                className="w-11 h-11 flex items-center justify-center rounded-lg hover:bg-marigold-50"
                aria-label={`${star} star${star > 1 ? 's' : ''} and up`}
              >
                <Star
                  className={cn(
                    'w-6 h-6',
                    selected ? 'fill-marigold-400 text-marigold-600' : 'fill-slate-100 text-slate-400'
                  )}
                />
              </button>
            )
          })}
          {filters.rating && <span className="text-xs text-slate-700 ml-1">{filters.rating}+ stars</span>}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={onReset}
        disabled={!active}
        className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-teal-600/40 bg-white text-teal-800 text-sm font-bold hover:bg-teal-50 disabled:opacity-50 disabled:pointer-events-none"
      >
        <X className="w-4 h-4" aria-hidden="true" />
        Clear filters
      </button>
    </div>
  )

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <aside aria-label="Filters">
        <PaintedFrame paint="teal" tilt={-0.3} bodyClassName="p-5">
          <h2 className="font-display text-xl font-extrabold text-teal-900 mb-4 relative z-[1]">Filters</h2>
          <div className="relative z-[1]">{content}</div>
        </PaintedFrame>
      </aside>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-expanded={mobileOpen}
        aria-controls={panelId}
        className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-teal-600/40 bg-white text-teal-800 font-bold hover:bg-teal-50"
      >
        <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
        {mobileOpen ? 'Hide filters' : 'Filters'}
        {active && <span className="text-xs bg-magenta-600 text-white rounded-full px-2 py-0.5">Active</span>}
      </button>
      <div id={panelId} hidden={!mobileOpen} className="mt-3">
        <PaintedFrame compact paint="teal" bodyClassName="p-4">
          {content}
        </PaintedFrame>
      </div>
    </div>
  )
}

export default ServiceFilter
