import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  Clock,
  CheckCircle,
  DollarSign,
  ArrowRight,
  Calendar,
  User as UserIcon,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { BookingCard } from '@/components/booking/BookingCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { getBookings } from '@/api/booking.api'
import type { Booking } from '@/types'
import { BookingStatus } from '@/types'
import { formatDate, formatCurrency, cn } from '@/lib/utils'
import { PageHeader } from '@/components/admin/PageHeader'

interface DashboardData {
  bookings: Booking[]
  total: number
  pending: number
  completed: number
  totalSpent: number
}

function computeDashboard(bookings: Booking[]): DashboardData {
  const total = bookings.length
  const pending = bookings.filter((b) => b.status === 'PENDING').length
  const completed = bookings.filter((b) => b.status === 'COMPLETED').length
  const totalSpent = bookings
    .filter((b) => b.status === 'COMPLETED')
    .reduce((sum, b) => sum + (b.totalAmount ?? 0), 0)
  return { bookings, total, pending, completed, totalSpent }
}

const quickActions = [
  {
    label: 'Find a stay or trip',
    description: 'Browse apartments, houses, hotels and travel packages',
    href: '/services',
    icon: BookOpen,
    color: 'teal',
  },
  {
    label: 'View all bookings',
    description: 'Track the status of every booking',
    href: '/dashboard/bookings',
    icon: Calendar,
    color: 'magenta',
  },
  {
    label: 'My profile',
    description: 'Update your name, phone and photo',
    href: '/dashboard/profile',
    icon: UserIcon,
    color: 'marigold',
  },
]

const colorClassMap: Record<string, string> = {
  teal: 'bg-teal-700 text-white',
  magenta: 'bg-magenta-600 text-white',
  marigold: 'bg-marigold-400 text-teal-950',
}

export default function Dashboard() {
  const { user } = useAuth()

  const { data: bookingsResp, loading } = useApi<{ data: Booking[]; meta: { total: number } }>(
    () => getBookings({ page: 1, limit: 100 }),
    { immediate: true }
  )

  const dashboard = useMemo<DashboardData>(() => {
    const list: Booking[] = bookingsResp?.data ?? []
    return computeDashboard(list)
  }, [bookingsResp])

  const recentBookings = useMemo(
    () => [...(bookingsResp?.data ?? [])].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ).slice(0, 5),
    [bookingsResp]
  )

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back, ${user?.name ?? 'guest'}`}
        description={formatDate(new Date().toISOString())}
      />

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Bookings"
          value={loading ? '—' : dashboard.total}
          icon={BookOpen}
          colorScheme="indigo"
        />
        <StatsCard
          title="Pending"
          value={loading ? '—' : dashboard.pending}
          icon={Clock}
          colorScheme="amber"
        />
        <StatsCard
          title="Completed"
          value={loading ? '—' : dashboard.completed}
          icon={CheckCircle}
          colorScheme="emerald"
        />
        <StatsCard
          title="Total Spent"
          value={
            loading
              ? '—'
              : formatCurrency(dashboard.totalSpent, recentBookings[0]?.currency)
          }
          icon={DollarSign}
          colorScheme="violet"
        />
      </div>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <h2 className="font-display text-lg font-bold text-slate-900">Recent bookings</h2>
          <Link
            to="/dashboard/bookings"
            className="text-sm text-teal-800 hover:text-teal-950 font-bold flex items-center gap-1 min-h-11 underline underline-offset-4 decoration-marigold-500 decoration-2"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <CardBody className="p-0">
          {loading ? (
            <div className="flex flex-col divide-y divide-slate-100">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-5 animate-pulse motion-reduce:animate-none flex gap-4" aria-hidden="true">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-6 w-20 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="p-10 text-center">
              <BookOpen className="w-10 h-10 text-teal-600 mx-auto mb-3" aria-hidden="true" />
              <p className="text-slate-700 text-sm">No bookings yet. Find somewhere to stay or a trip to take.</p>
              <Link
                to="/services"
                className="mt-3 inline-flex items-center min-h-11 text-sm text-teal-800 font-bold underline underline-offset-4 decoration-marigold-500 decoration-2"
              >
                Browse listings
              </Link>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-slate-100">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="p-4">
                  <BookingCard booking={booking} />
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Quick Actions */}
      <div>
        <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Quick actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              to={action.href}
              className="group bg-white rounded-2xl border border-slate-200 shadow-card p-5 flex items-start gap-4 hover:border-teal-300 hover:shadow-elevated transition-all duration-200"
            >
              <div
                className={cn(
                  'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-200',
                  colorClassMap[action.color]
                )}
              >
                <action.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900">{action.label}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{action.description}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-teal-700 mt-0.5 transition-colors flex-shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
