import { useState, useEffect } from 'react'
import { Search, Briefcase, Star } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/admin/PageHeader'
import { ToggleSwitch, PaginationBar } from '@/components/admin/controls'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { getAdminServices, toggleFeatured, toggleServiceActive } from '@/api/admin.api'
import { formatCurrency } from '@/lib/utils'
import type { Service } from '@/types'
import { locationLine, PROPERTY_TYPE_LABEL } from '@/lib/stay'

// ─── Helpers ───────────────────────────────────────────────────────────────────

function priceLabel(service: Service): string {
  const amount = formatCurrency(Number(service.price), service.currency)
  switch (service.priceType) {
    case 'STARTING_FROM':
      return `From ${amount}`
    case 'PER_PERSON':
      return `${amount}/person`
    case 'PER_NIGHT':
      return `${amount}/night`
    case 'NEGOTIABLE':
      return 'Negotiable'
    default:
      return amount
  }
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AdminServices() {
  const [search, setSearch] = useState('')
  const [togglingFeatured, setTogglingFeatured] = useState<number | null>(null)
  const [togglingActive, setTogglingActive] = useState<number | null>(null)

  const debouncedSearch = useDebounce(search, 400)
  const pagination = usePagination(12)

  const { data, loading, execute: reload } = useApi<{
    data: Service[]
    meta: { total: number; page: number; limit: number; totalPages: number }
  }>(
    () =>
      getAdminServices({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch || undefined,
      }),
    { immediate: true, deps: [pagination.page, debouncedSearch] }
  )

  useEffect(() => {
    if (data?.meta?.total !== undefined) {
      pagination.setTotal(data.meta.total)
    }
  }, [data?.meta?.total])

  useEffect(() => {
    pagination.reset()
  }, [debouncedSearch])

  const services: Service[] = data?.data ?? []

  const handleToggleFeatured = async (service: Service) => {
    setTogglingFeatured(service.id)
    try {
      await toggleFeatured(service.id, !service.isFeatured)
      reload()
    } finally {
      setTogglingFeatured(null)
    }
  }

  const handleToggleActive = async (service: Service) => {
    setTogglingActive(service.id)
    try {
      await toggleServiceActive(service.id, !service.isActive)
      reload()
    } finally {
      setTogglingActive(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Listings" description="Feature or hide any listing on the platform" />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 min-w-0">
          <Input
            aria-label="Search listings"
            placeholder="Search listings…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardBody className="p-0">
          {loading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                  <div className="w-10 h-10 rounded-lg bg-slate-200 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 bg-slate-200 rounded w-2/5" />
                    <div className="h-3 bg-slate-100 rounded w-1/4" />
                  </div>
                  <div className="h-5 w-9 bg-slate-100 rounded-full" />
                  <div className="h-5 w-9 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="py-16 text-center">
              <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-700 text-sm">No listings found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-teal-900/15 text-left bg-teal-50">
                    <th scope="col" className="px-5 py-3 text-xs font-bold text-slate-700 whitespace-nowrap">Listing</th>
                    <th scope="col" className="px-5 py-3 text-xs font-bold text-slate-700 whitespace-nowrap">Host / agency</th>
                    <th scope="col" className="px-5 py-3 text-xs font-bold text-slate-700 whitespace-nowrap">Type and place</th>
                    <th scope="col" className="px-5 py-3 text-xs font-bold text-slate-700 whitespace-nowrap">Price</th>
                    <th scope="col" className="px-5 py-3 text-xs font-bold text-slate-700 whitespace-nowrap">Rating</th>
                    <th scope="col" className="px-5 py-3 text-xs font-bold text-slate-700 whitespace-nowrap">Featured</th>
                    <th scope="col" className="px-5 py-3 text-xs font-bold text-slate-700 whitespace-nowrap">Visible</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {services.map((service) => (
                    <tr key={service.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          {service.thumbnail ? (
                            <img
                              src={service.thumbnail}
                              alt={service.title}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-5 h-5 text-slate-400" />
                            </div>
                          )}
                          <span className="font-medium text-slate-800 truncate max-w-[180px] block">
                            {service.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 text-xs truncate max-w-[120px]">
                        {service.agency?.name ?? '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        {service.propertyType || service.category ? (
                          <Badge variant="default">{service.propertyType ? PROPERTY_TYPE_LABEL[service.propertyType] : service.category?.name}</Badge>
                        ) : (
                          <span className="text-slate-600 text-xs">—</span>
                        )}
                        {locationLine(service) && <p className="text-xs text-slate-700 mt-1">{locationLine(service)}</p>}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800 whitespace-nowrap text-xs">
                        {priceLabel(service)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1 text-marigold-700">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span className="text-sm font-medium text-slate-700">
                            {service.rating.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <ToggleSwitch
                          checked={service.isFeatured}
                          label={`Featured: ${service.title}`}
                          onText="Yes"
                          offText="No"
                          onChange={() => handleToggleFeatured(service)}
                          disabled={togglingFeatured === service.id}
                        />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <ToggleSwitch
                            checked={service.isActive}
                            label={`Visible: ${service.title}`}
                            onText="Yes"
                            offText="No"
                            onChange={() => handleToggleActive(service)}
                            disabled={togglingActive === service.id}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      <PaginationBar pagination={pagination} />
    </div>
  )
}
