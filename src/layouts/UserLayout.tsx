import { useState, useRef, useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import {
  Home,
  Calendar,
  FileText,
  MessageSquare,
  User,
  Menu,
  Bell,
  ChevronDown,
  LogOut,
} from 'lucide-react'
import Sidebar from '@/components/common/Sidebar'
import { useAuth } from '@/context/AuthContext'

const sidebarItems = [
  { label: 'Dashboard', href: '/dashboard', icon: Home },
  { label: 'Bookings', href: '/dashboard/bookings', icon: Calendar },
  { label: 'Documents', href: '/dashboard/documents', icon: FileText },
  { label: 'Messages', href: '/dashboard/messages', icon: MessageSquare },
  { label: 'Profile', href: '/dashboard/profile', icon: User },
]

function buildBreadcrumb(pathname: string): string[] {
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
}

export default function UserLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const { user, logout } = useAuth()

  const breadcrumbs = buildBreadcrumb(location.pathname)

  // Close dropdown on outside click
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
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U'

  return (
    <div className="min-h-screen bg-paper">
      {/* Sidebar */}
      <Sidebar
        items={sidebarItems}
        title="Dayfuna"
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main area — offset for desktop sidebar */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top header */}
        <header className="sticky top-0 z-10 bg-white border-b-[3px] border-marigold-400 h-16 flex items-center gap-4 px-4 sm:px-6">
          {/* Hamburger (mobile) */}
          <button
            className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-900 transition-colors"
            onClick={() => setMobileOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={22} />
          </button>

          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex-1 hidden sm:flex items-center gap-1.5 text-sm text-slate-600">
            {breadcrumbs.map((crumb, idx) => (
              <span key={idx} className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-slate-400" aria-hidden="true">/</span>}
                <span
                  className={
                    idx === breadcrumbs.length - 1
                      ? 'text-teal-900 font-bold'
                      : ''
                  }
                >
                  {crumb}
                </span>
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-3 ml-auto">
            {/* Notification bell */}
            <button aria-label="Notifications" className="relative w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-teal-50 hover:text-teal-900 transition-colors">
              <Bell size={20} aria-hidden="true" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-magenta-600" aria-hidden="true" />
            </button>

            {/* User dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                className="flex items-center gap-2 px-2 min-h-11 rounded-lg hover:bg-teal-50 transition-colors"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-label="Account menu"
                onClick={() => setDropdownOpen((o) => !o)}
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-teal-700 text-white text-xs font-semibold">
                  {initials}
                </span>
                <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[120px] truncate">
                  {user?.name ?? 'User'}
                </span>
                <ChevronDown size={16} className="text-slate-500" aria-hidden="true" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-elevated py-1 z-50">
                  <Link
                    to="/dashboard/profile"
                    className="flex items-center gap-2 px-4 min-h-11 text-sm text-slate-700 hover:bg-teal-50"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <User size={16} />
                    Profile
                  </Link>
                  <hr className="my-1 border-slate-100" />
                  <button
                    className="flex w-full items-center gap-2 px-4 min-h-11 text-sm text-red-700 hover:bg-red-50"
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

        {/* Page content */}
        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
