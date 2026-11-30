import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Bell,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  User,
  LogOut,
  Zap,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import logo from '@/assets/logo.png'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Listings', href: '/services' },
  { label: 'Hosts', href: '/agencies' },
  { label: 'Blog', href: '/blog' },
]

function getDashboardPath(role: string) {
  if (role === 'ADMIN') return '/admin'
  if (role === 'AGENCY') return '/agency'
  return '/dashboard'
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-teal-900 border-b-4 border-marigold-400 shadow-elevated">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[68px]">

          {/* Logo */}
          <Link to="/" className="flex items-center flex-shrink-0 bg-white rounded-xl px-3 py-1 ring-2 ring-marigold-400/80 shadow-card">
            <img src={logo} alt="Dayfuna" className="h-9 w-auto" />
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-0.5">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                end={link.href === '/'}
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center min-h-11 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150',
                    isActive
                      ? 'text-teal-950 bg-marigold-400'
                      : 'text-teal-50 hover:text-white hover:bg-teal-700'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <>
                {/* Notification bell */}
                <button
                  className="relative p-3 rounded-xl text-teal-100 hover:text-white hover:bg-teal-700 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {(user.unreadNotifications ?? 0) > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-white text-[10px] rounded-full flex items-center justify-center font-bold leading-none">
                      {user.unreadNotifications! > 9 ? '9+' : user.unreadNotifications}
                    </span>
                  )}
                </button>

                {/* User avatar dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={dropdownOpen}
                    aria-label="Account menu"
                    className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-teal-700 transition-colors border border-transparent"
                  >
                    <div className="w-8 h-8 rounded-full bg-marigold-400 flex items-center justify-center text-teal-950 text-xs font-bold ring-2 ring-white">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        getInitials(user.name)
                      )}
                    </div>
                    <span className="hidden sm:block text-sm font-semibold text-white max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown
                      className={cn(
                        'hidden sm:block w-4 h-4 text-teal-200 transition-transform duration-200',
                        dropdownOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-modal border-2 border-marigold-400 py-1.5 z-50 animate-scale-in">
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                        <p className="text-xs text-slate-600 truncate mt-0.5">{user.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          to={getDashboardPath(user.role)}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 min-h-11 px-4 py-2.5 text-sm text-slate-800 hover:bg-teal-50 hover:text-teal-800 transition-colors rounded-lg mx-1"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Dashboard
                        </Link>
                        <Link
                          to={`${getDashboardPath(user.role)}/profile`}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 min-h-11 px-4 py-2.5 text-sm text-slate-800 hover:bg-teal-50 hover:text-teal-800 transition-colors rounded-lg mx-1"
                        >
                          <User className="w-4 h-4" />
                          Profile
                        </Link>
                      </div>
                      <div className="border-t border-slate-100 pt-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 w-full min-h-11 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50 transition-colors rounded-lg mx-1 font-medium"
                          style={{ width: 'calc(100% - 8px)' }}
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="inline-flex items-center min-h-11 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 rounded-xl transition-all"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-1.5 min-h-11 px-5 py-2 text-sm font-bold text-teal-950 bg-marigold-400 rounded-xl border border-marigold-600/60 shadow-[inset_0_1px_0_rgb(255_255_255/0.55)] hover:bg-marigold-300 active:scale-[0.97] transition-all duration-200"
                >
                  <Zap className="w-3.5 h-3.5" />
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-3 rounded-xl text-white hover:bg-teal-700 transition-colors"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-teal-700 bg-teal-900 shadow-elevated">
          <nav className="px-4 py-3 space-y-0.5">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                end={link.href === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center min-h-11 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors',
                    isActive
                      ? 'text-teal-950 bg-marigold-400'
                      : 'text-teal-50 hover:text-white hover:bg-teal-700'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          {!isAuthenticated && (
            <div className="px-4 py-3 border-t border-teal-700 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center min-h-11 w-full text-center px-4 py-3 text-sm font-semibold text-white border border-teal-500 rounded-xl hover:bg-teal-700 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center min-h-11 w-full text-center px-4 py-3 text-sm font-bold text-teal-950 bg-marigold-400 rounded-xl border border-marigold-600/60 hover:bg-marigold-300 active:scale-[0.97] transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
