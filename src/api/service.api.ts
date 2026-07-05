import apiClient from './client'
import type { Service } from '@/types'

export interface ServiceQueryParams {
  page?: number
  limit?: number
  search?: string
  categoryId?: string
  minPrice?: string
  maxPrice?: string
  rating?: string
  sortBy?: string
  featured?: boolean
}

export interface PaginatedServices {
  data: Service[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export const getServices = async (params: ServiceQueryParams = {}): Promise<PaginatedServices> => {
  const res = await apiClient.get('/services', { params })
  return res.data?.data ?? { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } }
}

export const getFeaturedServices = async (limit = 6): Promise<Service[]> => {
  const res = await apiClient.get('/services', { params: { featured: true, limit } })
  const d = res.data?.data
  return d?.data ?? d ?? []
}

export const getServiceBySlug = async (slug: string): Promise<Service> => {
  const res = await apiClient.get(`/services/${slug}`)
  return res.data?.data
}

export const createService = async (data: Partial<Service>): Promise<Service> => {
  const res = await apiClient.post('/services', data)
  return res.data?.data
}

export const updateService = async (id: number, data: Partial<Service>): Promise<Service> => {
  const res = await apiClient.put(`/services/${id}`, data)
  return res.data?.data
}

export const deleteService = async (id: number): Promise<void> => {
  await apiClient.delete(`/services/${id}`)
}
