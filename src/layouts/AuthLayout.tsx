import { CheckCircle } from 'lucide-react'
import { Outlet } from 'react-router-dom'

const highlights = [
  '500+ Verified Agencies',
  '10,000+ Bookings',
  'Secure & Reliable',
]

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Left panel — hidden on mobile, visible on lg+ */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-2/5 flex-col items-center justify-center bg-gradient-to-br from-indigo-600 to-indigo-800 px-12 py-16">
        <div className="text-center text-white max-w-xs">
          {/* Logo */}
          <h1 className="text-4xl font-bold tracking-tight mb-3">Dayfuna</h1>
          {/* Tagline */}
          <p className="text-indigo-200 text-base mb-10">Your trusted service marketplace</p>
          {/* Bullet points */}
          <ul className="space-y-4 text-left">
            {highlights.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-indigo-300 flex-shrink-0" />
                <span className="text-sm text-indigo-100">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right panel — full width on mobile, half on lg+ */}
      <div className="flex-1 flex items-center justify-center bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md mx-auto">
          {/* Mobile brand */}
          <div className="lg:hidden text-center mb-8">
            <h1 className="text-3xl font-bold text-indigo-600">Dayfuna</h1>
            <p className="text-slate-500 text-sm mt-1">Your trusted service marketplace</p>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
