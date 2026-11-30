import apiClient from './client'
import type { Review, Service, ServiceAvailability, ServiceBlock } from '@/types'

export interface ServiceQueryParams {
  page?: number
  limit?: number
  search?: string
  categoryId?: string
  minPrice?: string
  maxPrice?: string
  rating?: string
  sortBy?: string
  sortOrder?: string
  featured?: boolean
  // stay filters
  city?: string
  area?: string
  propertyType?: string
  minGuests?: string
  bedrooms?: string
  /** comma separated amenity keys; a listing must have all of them */
  amenities?: string
  checkIn?: string
  checkOut?: string
  agencyId?: string | number
}

export interface PaginatedServices {
  data: Service[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export const getServices = async (params: ServiceQueryParams = {}): Promise<PaginatedServices> => {
  const res = await apiClient.get<PaginatedServices>('/services', { params })
  return {
    data: res.data?.data ?? [],
    meta: res.data?.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
  }
}

export const getFeaturedServices = async (limit = 6): Promise<Service[]> => {
  const res = await apiClient.get('/services/featured', { params: { limit } })
  const d = res.data?.data
  return d?.data ?? d ?? []
}

export const getServiceBySlug = async (slug: string): Promise<Service> => {
  const res = await apiClient.get<{ data: Service }>(`/services/slug/${slug}`)
  return res.data.data
}

export const getServiceById = async (id: number): Promise<Service> => {
  const res = await apiClient.get<{ data: Service }>(`/services/${id}`)
  return res.data.data
}

export const createService = async (data: Partial<Service>): Promise<Service> => {
  const res = await apiClient.post('/services', data)
  return res.data?.data
}

export const updateService = async (id: number, data: Partial<Service>): Promise<Service> => {
  const res = await apiClient.patch(`/services/${id}`, data)
  return res.data?.data
}

export const deleteService = async (id: number): Promise<void> => {
  await apiClient.delete(`/services/${id}`)
}

export const getServiceAvailability = async (id: number, from: string, to: string): Promise<ServiceAvailability> => {
  const res = await apiClient.get(`/services/${id}/availability`, { params: { from, to } })
  const d = res.data?.data ?? {}
  return { unavailable: d.unavailable ?? [], minNights: d.minNights ?? 1, maxNights: d.maxNights ?? null }
}

const dateOnly = (v: string) => String(v).slice(0, 10)

export const getServiceBlocks = async (id: number): Promise<ServiceBlock[]> => {
  const res = await apiClient.get(`/services/${id}/blocks`)
  const rows: ServiceBlock[] = res.data?.data ?? []
  return rows.map((b) => ({ ...b, startDate: dateOnly(b.startDate), endDate: dateOnly(b.endDate) }))
}

export const createServiceBlock = async (
  id: number,
  data: { startDate: string; endDate: string; reason?: string }
): Promise<ServiceBlock> => {
  const res = await apiClient.post(`/services/${id}/blocks`, data)
  return res.data?.data
}

export const deleteServiceBlock = async (id: number, blockId: number): Promise<void> => {
  await apiClient.delete(`/services/${id}/blocks/${blockId}`)
}

export const getServiceReviews = async (serviceId: number, limit = 6): Promise<Review[]> => {
  const res = await apiClient.get(`/reviews/services/${serviceId}`, { params: { limit } })
  return res.data?.data ?? []
}
