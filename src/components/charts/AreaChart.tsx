import {
  ResponsiveContainer,
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'

interface AreaChartProps {
  data: any[]
  dataKey: string
  xKey: string
  title?: string
  color?: string
  formatValue?: (v: number) => string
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
  formatValue?: (v: number) => string
}

function CustomTooltip({ active, payload, label, formatValue }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const val = payload[0].value
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-md px-3 py-2 text-sm">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      <p className="font-medium" style={{ color: payload[0].color }}>
        {formatValue ? formatValue(val) : val}
      </p>
    </div>
  )
}

const GRADIENT_ID = 'areaGradientIndigo'

export function AreaChart({
  data,
  dataKey,
  xKey,
  title,
  color = '#0f6f68',
  formatValue,
}: AreaChartProps) {
  return (
    <Card>
      {title && (
        <CardHeader>
          <h3 className="font-display text-lg font-bold text-teal-900">{title}</h3>
        </CardHeader>
      )}
      <CardBody>
        <div role="img" aria-label={`${title ?? 'Chart'}: ${data.map((d) => `${d[xKey]} ${formatValue ? formatValue(d[dataKey]) : d[dataKey]}`).join(', ') || 'no data'}`}>
        <ResponsiveContainer width="100%" height={240}>
          <RechartsAreaChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={GRADIENT_ID} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.18} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8efee" />
            <XAxis
              dataKey={xKey}
              tick={{ fontSize: 12, fill: '#435959' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#435959' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatValue}
            />
            <Tooltip
              content={<CustomTooltip formatValue={formatValue} />}
            />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2.5}
              fill={`url(#${GRADIENT_ID})`}
              dot={false}
              activeDot={{ r: 5, fill: color, strokeWidth: 0 }}
            />
          </RechartsAreaChart>
        </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  )
}
