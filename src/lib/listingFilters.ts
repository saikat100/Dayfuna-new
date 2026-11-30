import { todayISO } from '@/lib/stay'

/** Everything the listings page can filter by. Each key is also a URL query parameter. */
export interface ListingFilters {
  categoryId?: string
  propertyType?: string
  city?: string
  minGuests?: string
  bedrooms?: string
  /** comma separated amenity keys */
  amenities?: string
  minPrice?: string
  maxPrice?: string
  rating?: string
  checkIn?: string
  checkOut?: string
  sortBy?: string
}

const KEYS: (keyof ListingFilters)[] = [
  'categoryId', 'propertyType', 'city', 'minGuests', 'bedrooms', 'amenities',
  'minPrice', 'maxPrice', 'rating', 'checkIn', 'checkOut',
]

export function filtersFromParams(params: URLSearchParams): ListingFilters {
  const f: ListingFilters = { sortBy: params.get('sortBy') ?? 'latest' }
  for (const k of KEYS) {
    const v = params.get(k)
    if (v) f[k] = v
  }
  // Dates in the past or out of order are dropped rather than sent to the API.
  if (f.checkIn && f.checkOut && (f.checkIn < todayISO() || f.checkOut <= f.checkIn)) {
    delete f.checkIn
    delete f.checkOut
  }
  return f
}

export function paramsFromFilters(f: ListingFilters): Record<string, string> {
  const p: Record<string, string> = {}
  for (const k of KEYS) {
    const v = f[k]
    if (v) p[k] = v
  }
  if (f.sortBy && f.sortBy !== 'latest') p.sortBy = f.sortBy
  return p
}

export function hasActiveFilters(f: ListingFilters): boolean {
  return KEYS.some((k) => !!f[k])
}
