// ─── Enums ────────────────────────────────────────────────────────────────────

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  AGENCY_OWNER = 'AGENCY_OWNER',
  AGENCY_STAFF = 'AGENCY_STAFF',
  CLIENT = 'CLIENT',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum BookingPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  MOBILE_BANKING = 'MOBILE_BANKING',
  ONLINE = 'ONLINE',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
}

export enum PriceType {
  FIXED = 'FIXED',
  PER_PERSON = 'PER_PERSON',
  PER_DAY = 'PER_DAY',
  NEGOTIABLE = 'NEGOTIABLE',
}

export enum BlogStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

// ─── Core Interfaces ──────────────────────────────────────────────────────────

export interface IUser {
  id: number
  name: string
  email: string
  password: string
  phone?: string | null
  avatar?: string | null
  role: UserRole
  agencyId?: number | null
  isActive: boolean
  isEmailVerified: boolean
  emailVerificationToken?: string | null
  passwordResetToken?: string | null
  passwordResetExpires?: Date | null
  refreshToken?: string | null
  lastLoginAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface IAgency {
  id: number
  name: string
  slug: string
  description?: string | null
  logo?: string | null
  coverImage?: string | null
  email: string
  phone: string
  address: string
  city: string
  country: string
  website?: string | null
  licenseNumber?: string | null
  isVerified: boolean
  isActive: boolean
  rating: number
  totalReviews: number
  ownerId: number
  createdAt: Date
  updatedAt: Date
}

export interface IService {
  id: number
  title: string
  slug: string
  description: string
  shortDescription?: string | null
  thumbnail?: string | null
  images: string[]
  category: string
  subCategory?: string | null
  price: number
  priceType: PriceType
  discountPrice?: number | null
  duration?: string | null
  maxGroupSize?: number | null
  minGroupSize?: number | null
  inclusions: string[]
  exclusions: string[]
  highlights: string[]
  itinerary?: object | null
  tags: string[]
  isActive: boolean
  isFeatured: boolean
  rating: number
  totalReviews: number
  totalBookings: number
  agencyId: number
  createdAt: Date
  updatedAt: Date
}

export interface IBooking {
  id: number
  bookingNumber: string
  userId: number
  serviceId: number
  agencyId: number
  status: BookingStatus
  priority: BookingPriority
  travelDate?: Date | null
  returnDate?: Date | null
  numberOfPeople: number
  adults: number
  children: number
  infants: number
  totalAmount: number
  paidAmount: number
  discountAmount: number
  specialRequests?: string | null
  internalNotes?: string | null
  contactName: string
  contactEmail: string
  contactPhone: string
  passportNumbers: string[]
  emergencyContact?: string | null
  assignedTo?: number | null
  cancellationReason?: string | null
  cancelledAt?: Date | null
  completedAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface IPayment {
  id: number
  bookingId: number
  userId: number
  amount: number
  currency: string
  method: PaymentMethod
  status: PaymentStatus
  transactionId?: string | null
  gatewayResponse?: object | null
  paidAt?: Date | null
  refundedAt?: Date | null
  refundAmount?: number | null
  refundReason?: string | null
  receiptUrl?: string | null
  notes?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface IDocument {
  id: number
  bookingId: number
  userId: number
  name: string
  type: string
  url: string
  size?: number | null
  mimeType?: string | null
  isVerified: boolean
  uploadedAt: Date
  createdAt: Date
  updatedAt: Date
}

export interface IChat {
  id: number
  bookingId?: number | null
  agencyId: number
  clientId: number
  subject?: string | null
  isActive: boolean
  lastMessageAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface IMessage {
  id: number
  chatId: number
  senderId: number
  content: string
  attachments: string[]
  isRead: boolean
  readAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface IReview {
  id: number
  serviceId: number
  bookingId: number
  userId: number
  agencyId: number
  rating: number
  title?: string | null
  content: string
  images: string[]
  isVerified: boolean
  isApproved: boolean
  ownerReply?: string | null
  ownerRepliedAt?: Date | null
  helpfulCount: number
  createdAt: Date
  updatedAt: Date
}

export interface INotification {
  id: number
  userId: number
  type: string
  title: string
  message: string
  data?: object | null
  isRead: boolean
  readAt?: Date | null
  link?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface IBlog {
  id: number
  title: string
  slug: string
  content: string
  excerpt?: string | null
  thumbnail?: string | null
  images: string[]
  tags: string[]
  category?: string | null
  status: BlogStatus
  authorId: number
  agencyId?: number | null
  metaTitle?: string | null
  metaDescription?: string | null
  publishedAt?: Date | null
  viewCount: number
  createdAt: Date
  updatedAt: Date
}

export interface IBanner {
  id: number
  title: string
  subtitle?: string | null
  imageUrl: string
  link?: string | null
  buttonText?: string | null
  isActive: boolean
  sortOrder: number
  startDate?: Date | null
  endDate?: Date | null
  createdAt: Date
  updatedAt: Date
}

// ─── Auth & API Types ─────────────────────────────────────────────────────────

export interface JWTPayload {
  id: number
  email: string
  role: string
  agencyId?: number
}

export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data?: T
  errors?: unknown
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
