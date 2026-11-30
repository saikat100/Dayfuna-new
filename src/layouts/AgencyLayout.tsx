import { useState, useRef, useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  Users,
  Star,
  Settings,
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  User,
} from 'lucide-react'
import Sidebar from '@/components/common/Sidebar'
import { useAuth } from '@/context/AuthContext'

const sidebarItems = [
  { label: 'Dashboard', href: '/agency', icon: LayoutDashboard },
  { label: 'Listings', href: '/agency/services', icon: Briefcase },
  { label: 'Bookings', href: '/agency/bookings', icon: Calendar },
  { label: 'Guests', href: '/agency/clients', icon: Users },
  { label: 'Reviews', href: '/agency/reviews', icon: Star },
  { label: 'Profile', href: '/agency/profile', icon: Settings },
]

function buildBreadcrumb(pathname: string): string[] {
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
}

export default function AgencyLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const { user, logout } = useAuth()

  const breadcrumbs = buildBreadcrumb(location.pathname)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'AG'

  return (
    <div className="min-h-screen bg-slate-50">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-marigold-400 focus:text-teal-950 focus:font-bold focus:px-4 focus:py-2 focus:rounded-lg">Skip to content</a>
      <Sidebar
        items={sidebarItems}
        title="Provider panel"
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white border-b-2 border-teal-900/10 h-16 flex items-center gap-4 px-4 sm:px-6">
          <button
            className="lg:hidden w-11 h-11 flex items-center justify-center rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-900 transition-colors"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <nav aria-label="Breadcrumb" className="flex-1 hidden sm:flex items-center gap-1.5 text-sm text-slate-600">
            {breadcrumbs.map((crumb, idx) => (
              <span key={idx} className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-slate-300">/</span>}
                <span
                  className={
                    idx === breadcrumbs.length - 1
                      ? 'text-slate-800 font-medium'
                      : 'hover:text-slate-700'
                  }
                >
                  {crumb}
                </span>
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              aria-label="Notifications"
              className="w-11 h-11 flex items-center justify-center rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-900 transition-colors"
            >
              <Bell size={20} />
            </button>

            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                className="flex items-center gap-2 px-2 min-h-[44px] rounded-lg hover:bg-teal-50 transition-colors"
                onClick={() => setDropdownOpen((o) => !o)}
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-teal-700 text-white text-xs font-semibold">
                  {initials}
                </span>
                <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[120px] truncate">
                  {user?.name ?? 'Host'}
                </span>
                <ChevronDown size={16} className="text-slate-600" aria-hidden="true" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white border border-slate-200 rounded-xl shadow-elevated py-1 z-50">
                  <Link
                    to="/agency/profile"
                    className="flex items-center gap-2 px-4 min-h-[44px] text-sm text-slate-800 hover:bg-teal-50"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <User size={16} />
                    Profile
                  </Link>
                  <hr className="my-1 border-slate-100" />
                  <button
                    className="flex w-full items-center gap-2 px-4 min-h-[44px] text-sm font-medium text-red-700 hover:bg-red-50"
                    onClick={() => { setDropdownOpen(false); logout() }}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
