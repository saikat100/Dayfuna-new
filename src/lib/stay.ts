import {
  Wifi, Snowflake, UtensilsCrossed, Car, Zap, ArrowUpDown, Sun, Waves, Coffee, Tv, WashingMachine,
  ShieldCheck, Droplets, Refrigerator, Laptop, Wind, Flame, Shirt, Bath, Dumbbell, Trees, Baby,
  PawPrint, Check, type LucideIcon,
} from 'lucide-react'
import type { CancellationPolicy, PropertyType, Service } from '@/types'

// ─── Dates (calendar days as YYYY-MM-DD strings, no time zones) ──────────────

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Parses YYYY-MM-DD (or the date part of an ISO datetime) as a local calendar day. */
export function parseISODate(s: string): Date {
  const [y, m, d] = String(s).slice(0, 10).split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(iso: string, n: number): string {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = parseISODate(checkIn)
  const b = parseISODate(checkOut)
  return Math.round((b.getTime() - a.getTime()) / 86400000)
}

/** "12 Dec 2026", or "Fri, 12 Dec 2026" with the weekday. */
export function formatDay(iso?: string | null, withWeekday = false): string {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en-GB', {
    weekday: withWeekday ? 'short' : undefined,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parseISODate(iso))
}

/** "12 Dec" */
export function formatDayShort(iso?: string | null): string {
  if (!iso) return ''
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(parseISODate(iso))
}

/** "14:00" becomes "2:00 PM" */
export function formatClock(t?: string | null): string {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`
}

// ─── Property types ──────────────────────────────────────────────────────────

export const PROPERTY_TYPE_LABEL: Record<PropertyType, string> = {
  APARTMENT: 'Apartment',
  HOUSE: 'House',
  HOTEL_ROOM: 'Hotel room',
  TRAVEL_PACKAGE: 'Travel package',
}

export const STAY_TYPES: PropertyType[] = ['APARTMENT', 'HOUSE', 'HOTEL_ROOM']

/** True for listings booked by check-in and check-out date. */
export function isStay(s: Pick<Service, 'propertyType'> | null | undefined): boolean {
  return !!s?.propertyType && STAY_TYPES.includes(s.propertyType)
}

export function isTravelPackage(s: Pick<Service, 'propertyType'> | null | undefined): boolean {
  return s?.propertyType === 'TRAVEL_PACKAGE'
}

/** Property type that belongs with a category, judged from its name. */
export function propertyTypeForCategory(name?: string | null): PropertyType | null {
  const n = (name ?? '').toLowerCase()
  if (n.includes('apartment')) return 'APARTMENT'
  if (n.includes('house') || n.includes('villa')) return 'HOUSE'
  if (n.includes('hotel')) return 'HOTEL_ROOM'
  if (n.includes('travel') || n.includes('package') || n.includes('trip') || n.includes('tour')) return 'TRAVEL_PACKAGE'
  return null
}

// ─── Price wording ───────────────────────────────────────────────────────────

export function priceUnitLabel(priceType?: string | null): string {
  switch (priceType) {
    case 'PER_NIGHT': return 'per night'
    case 'PER_PERSON': return 'per person'
    case 'HOURLY': return 'per hour'
    case 'STARTING_FROM': return 'starting from'
    case 'NEGOTIABLE': return 'negotiable'
    case 'CUSTOM': return 'custom price'
    default: return 'fixed price'
  }
}

export function num(v: unknown): number {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export interface StayQuote {
  nights: number
  nightly: number
  cleaning: number
  subtotal: number
  total: number
}

export function quoteStay(service: Pick<Service, 'price' | 'cleaningFee'>, nights: number): StayQuote {
  const nightly = num(service.price)
  const cleaning = num(service.cleaningFee)
  const subtotal = nightly * nights
  return { nights, nightly, cleaning, subtotal, total: subtotal + cleaning }
}

// ─── Location ────────────────────────────────────────────────────────────────

export function locationLine(s: Pick<Service, 'area' | 'city' | 'country'>, withCountry = false): string {
  return [s.area, s.city, withCountry ? s.country : null].filter(Boolean).join(', ')
}

/** Link that opens the place in Google Maps. No embedded map, so no key is needed. */
export function mapsUrl(s: Pick<Service, 'latitude' | 'longitude' | 'address' | 'city'>): string | null {
  if (s.latitude != null && s.longitude != null) {
    return `https://www.google.com/maps/search/?api=1&query=${s.latitude},${s.longitude}`
  }
  const q = [s.address, s.city].filter(Boolean).join(', ')
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null
}

// ─── Wording ─────────────────────────────────────────────────────────────────

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`
}

export function capacityLine(s: Pick<Service, 'maxGuests' | 'bedrooms'>): string {
  const parts: string[] = []
  if (s.maxGuests) parts.push(`up to ${plural(s.maxGuests, 'guest')}`)
  if (s.bedrooms) parts.push(plural(s.bedrooms, 'bedroom'))
  return parts.join(' · ')
}

// ─── Amenities ───────────────────────────────────────────────────────────────

export interface AmenityDef { key: string; label: string; Icon: LucideIcon }

export const AMENITIES: AmenityDef[] = [
  { key: 'wifi', label: 'Wi-Fi', Icon: Wifi },
  { key: 'ac', label: 'Air conditioning', Icon: Snowflake },
  { key: 'kitchen', label: 'Kitchen', Icon: UtensilsCrossed },
  { key: 'parking', label: 'Parking', Icon: Car },
  { key: 'generator', label: 'Backup generator', Icon: Zap },
  { key: 'lift', label: 'Lift', Icon: ArrowUpDown },
  { key: 'balcony', label: 'Balcony', Icon: Sun },
  { key: 'pool', label: 'Swimming pool', Icon: Waves },
  { key: 'breakfast', label: 'Breakfast', Icon: Coffee },
  { key: 'tv', label: 'TV', Icon: Tv },
  { key: 'washing_machine', label: 'Washing machine', Icon: WashingMachine },
  { key: 'security', label: 'Security', Icon: ShieldCheck },
  { key: 'hot_water', label: 'Hot water', Icon: Droplets },
  { key: 'fridge', label: 'Fridge', Icon: Refrigerator },
  { key: 'workspace', label: 'Workspace', Icon: Laptop },
  { key: 'hair_dryer', label: 'Hair dryer', Icon: Wind },
  { key: 'heating', label: 'Heating', Icon: Flame },
  { key: 'iron', label: 'Iron', Icon: Shirt },
  { key: 'bathtub', label: 'Bathtub', Icon: Bath },
  { key: 'gym', label: 'Gym', Icon: Dumbbell },
  { key: 'garden', label: 'Garden', Icon: Trees },
  { key: 'crib', label: 'Crib', Icon: Baby },
  { key: 'pets_allowed', label: 'Pets allowed', Icon: PawPrint },
]

const AMENITY_BY_KEY = new Map(AMENITIES.map((a) => [a.key, a]))

export function amenityDef(key: string): AmenityDef {
  const found = AMENITY_BY_KEY.get(key)
  if (found) return found
  const label = key.replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase())
  return { key, label, Icon: Check }
}

// ─── Cancellation ────────────────────────────────────────────────────────────

export const CANCELLATION_LABEL: Record<CancellationPolicy, string> = {
  FLEXIBLE: 'Flexible',
  MODERATE: 'Moderate',
  STRICT: 'Strict',
}

/** Plain-words meaning of each level. Dayfuna takes no payment online, so refunds are settled with the host. */
export const CANCELLATION_TEXT: Record<CancellationPolicy, string> = {
  FLEXIBLE: 'Guests can cancel a day or more before check-in and expect a full refund.',
  MODERATE: 'Guests can cancel about five days before check-in and expect a full refund.',
  STRICT: 'Refunds are limited. Cancel only if you are sure, and ask the host before booking if you are not.',
}

export const CANCELLATION_NOTE =
  'Dayfuna does not take payment online yet, so any refund is settled directly with the host.'
