import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import logo from '@/assets/logo.png'
import { useApi } from '@/hooks/useApi'
import { getCategories } from '@/api/category.api'
import type { ServiceCategory } from '@/types'

const companyLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'Blog', href: '/blog' },
  { label: 'Careers', href: '/careers' },
]

const supportLinks = [
  { label: 'Contact Us', href: '/contact' },
  { label: 'FAQ', href: '/faq' },
]

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Delete account', href: '/delete-account' },
]

export default function Footer() {
  const { data: categoriesData } = useApi<ServiceCategory[]>(getCategories, { immediate: true })
  const categories = Array.isArray(categoriesData) ? categoriesData : []

  return (
    <footer className="bg-teal-950 text-teal-100">
      <div className="bunting" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        {/* Top grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 pb-12 border-b border-teal-800">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link to="/" className="inline-flex items-center bg-white rounded-xl px-3 py-1.5 mb-3 ring-2 ring-marigold-400/80">
              <img src={logo} alt="Dayfuna" className="h-8 w-auto" />
            </Link>
            <p className="text-sm text-teal-100 leading-relaxed max-w-[240px]">
              Stays and trips, booked with verified hosts.
            </p>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-display text-base font-bold text-marigold-300 mb-4">
              Stays and trips
            </h3>
            <ul className="space-y-0">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/services?categoryId=${cat.id}`}
                    className="inline-flex items-center min-h-11 text-sm text-teal-100 hover:text-marigold-300 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display text-base font-bold text-marigold-300 mb-4">
              Company
            </h3>
            <ul className="space-y-0">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-flex items-center min-h-11 text-sm text-teal-100 hover:text-marigold-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-display text-base font-bold text-marigold-300 mb-4">
              Support
            </h3>
            <ul className="space-y-0">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-flex items-center min-h-11 text-sm text-teal-100 hover:text-marigold-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="font-display text-base font-bold text-marigold-300 mb-4 mt-8">
              Legal
            </h3>
            <ul className="space-y-0">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-flex items-center min-h-11 text-sm text-teal-100 hover:text-marigold-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-teal-200">
            &copy; {new Date().getFullYear()} Dayfuna. All rights reserved.
          </p>
          <a
            href="mailto:support@dayfuna.com"
            className="inline-flex items-center gap-2 min-h-11 text-sm font-semibold text-teal-100 hover:text-marigold-300"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            support@dayfuna.com
          </a>
        </div>
      </div>
    </footer>
  )
}
