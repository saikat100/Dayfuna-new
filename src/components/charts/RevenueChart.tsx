import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { formatCurrency } from '@/lib/utils'

interface RevenueChartProps {
  data: { month: string; revenue: number }[]
  title?: string
  currency?: string
}

interface TooltipPayload {
  value: number
  name: string
  color: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayload[]
  label?: string
  currency?: string
}

function CustomTooltip({ active, payload, label, currency }: CustomTooltipProps) {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-md px-3 py-2 text-sm">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-teal-700 font-medium">
          {formatCurrency(entry.value, currency)}
        </p>
      ))}
    </div>
  )
}

export function RevenueChart({ data, title = 'Revenue Overview', currency }: RevenueChartProps) {
  return (
    <Card>
      <CardHeader>
        <h3 className="font-display text-lg font-bold text-teal-900">{title}</h3>
      </CardHeader>
      <CardBody>
        <div role="img" aria-label={`${title}: ${data.map((d) => `${d.month} ${formatCurrency(d.revenue, currency)}`).join(', ') || 'no data'}`}>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8efee" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: '#435959' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#435959' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
            />
            <Tooltip content={<CustomTooltip currency={currency} />} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: '#435959', paddingTop: 12 }}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="#0f6f68"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#0f6f68', strokeWidth: 0 }}
              activeDot={{ r: 6, fill: '#0f6f68' }}
            />
          </LineChart>
        </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  )
}
