import apiClient from './client'
import type { User, Booking } from '@/types'

export interface PaginatedBookings {
  data: Booking[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export const getProfile = async (): Promise<User> => {
  const res = await apiClient.get('/users/profile')
  return res.data?.data
}

export const updateProfile = async (data: { name?: string; phone?: string }): Promise<User> => {
  const res = await apiClient.put('/users/profile', data)
  return res.data?.data
}

export const getDashboard = async (): Promise<any> => {
  const res = await apiClient.get('/users/dashboard')
  return res.data?.data
}

export const getUserBookings = async (params: { page?: number; limit?: number; status?: string } = {}): Promise<PaginatedBookings> => {
  const res = await apiClient.get('/bookings', { params })
  return res.data?.data ?? { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 0 } }
}
