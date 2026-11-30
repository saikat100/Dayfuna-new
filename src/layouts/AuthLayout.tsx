import { Link, Outlet } from 'react-router-dom'
import logo from '@/assets/logo.png'
import { PaintedFrame } from '@/components/frame/PaintedFrame'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-teal-900">
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-7">
            <Link to="/" aria-label="Dayfuna home" className="bg-white rounded-xl px-4 py-2 ring-2 ring-marigold-400 shadow-elevated">
              <img src={logo} alt="Dayfuna" className="h-10 w-auto" />
            </Link>
            <p className="font-display text-xl font-bold text-marigold-300 mt-4 text-center">
              Stays and trips, from hosts you can message
            </p>
          </div>
          <PaintedFrame tilt={-0.6} swing bodyClassName="p-6 sm:p-8">
            <Outlet />
          </PaintedFrame>
        </div>
      </main>
      <div className="bunting" aria-hidden="true" />
    </div>
  )
}
