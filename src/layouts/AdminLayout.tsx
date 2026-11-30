import { useState, useRef, useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Building2,
  Calendar,
  Briefcase,
  BookOpen,
  Image,
  Settings,
  Menu,
  ChevronDown,
  LogOut,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useLocation as useLocHook } from 'react-router-dom'
import logo from '@/assets/logo.png'

const sidebarItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Hosts & agencies', href: '/admin/agencies', icon: Building2 },
  { label: 'Bookings', href: '/admin/bookings', icon: Calendar },
  { label: 'Listings', href: '/admin/services', icon: Briefcase },
  { label: 'Blog posts', href: '/admin/blogs', icon: BookOpen },
  { label: 'Banners', href: '/admin/banners', icon: Image },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
]

function buildBreadcrumb(pathname: string): string[] {
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
}

function DarkSidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean
  onClose: () => void
}) {
  const location = useLocHook()

  const isActive = (href: string) => {
    if (href === location.pathname) return true
    if (href !== '/' && location.pathname.startsWith(href + '/')) return true
    return false
  }

  const content = (
    <div className="flex flex-col h-full bg-teal-950">
      {/* Sidebar header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-teal-800 flex-shrink-0">
        <Link to="/admin" className="inline-flex items-center bg-white rounded-lg px-2.5 py-1 shadow-sm">
          <img src={logo} alt="Dayfuna" className="h-7 w-auto" />
        </Link>
        <button
          className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-md text-teal-100 hover:bg-teal-800 hover:text-white"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2" aria-label="Admin">
        <ul className="space-y-0.5">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  onClick={onClose}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm transition-colors duration-150 ${
                    active
                      ? 'bg-marigold-400 text-teal-950 font-bold'
                      : 'text-teal-100 hover:bg-teal-800 hover:text-white'
                  }`}
                >
                  <Icon size={20} className="flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {content}
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:w-64">
        {content}
      </aside>
    </>
  )
}

export default function AdminLayout() {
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
    : 'AD'

  return (
    <div className="min-h-screen bg-paper">
      <DarkSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-teal-950 border-b-[3px] border-marigold-400 h-16 flex items-center gap-4 px-4 sm:px-6">
          <button
            className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-md text-teal-100 hover:bg-teal-800 hover:text-white transition-colors"
            onClick={() => setMobileOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={22} />
          </button>

          {/* Title / breadcrumb */}
          <div className="flex-1 hidden sm:flex items-center gap-1.5 text-sm text-teal-200">
            <span className="text-white font-display font-bold text-base mr-2">Admin</span>
            {breadcrumbs.length > 0 && <span className="text-teal-300">/</span>}
            {breadcrumbs.map((crumb, idx) => (
              <span key={idx} className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-teal-300">/</span>}
                <span
                  className={
                    idx === breadcrumbs.length - 1
                      ? 'text-white font-medium'
                      : 'text-teal-200'
                  }
                >
                  {crumb}
                </span>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            
            <div ref={dropdownRef} className="relative">
              <button
                className="flex items-center gap-2 px-2 min-h-[44px] rounded-lg hover:bg-teal-800 transition-colors"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-label="Account menu"
                onClick={() => setDropdownOpen((o) => !o)}
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-marigold-400 text-teal-950 text-xs font-bold">
                  {initials}
                </span>
                <span className="hidden sm:block text-sm font-medium text-teal-50 max-w-[120px] truncate">
                  {user?.name ?? 'Admin'}
                </span>
                <ChevronDown size={16} className="text-teal-200" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs text-slate-500">Signed in as</p>
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {user?.email ?? ''}
                    </p>
                  </div>
                  <Link
                    to="/admin/settings"
                    className="flex items-center gap-2 px-4 min-h-[44px] text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <User size={16} />
                    Profile
                  </Link>
                  <hr className="my-1 border-slate-100" />
                  <button
                    className="flex w-full items-center gap-2 px-4 min-h-[44px] text-sm text-red-700 hover:bg-red-50"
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

        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
