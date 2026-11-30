import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'

interface BookingStatusChartProps {
  data: { status: string; count: number }[]
  title?: string
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#f5a800',
  CONFIRMED: '#1b8a7f',
  IN_PROGRESS: '#d4146e',
  COMPLETED: '#2a9420',
  CANCELLED: '#e24a2e',
  REJECTED: '#809898',
  REFUNDED: '#435959',
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
  REFUNDED: 'Refunded',
}

interface TooltipPayload {
  name: string
  value: number
  payload: { status: string; count: number }
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayload[]
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-md px-3 py-2 text-sm">
      <p className="font-semibold text-slate-700">{item.name}</p>
      <p className="text-slate-600">
        Count: <span className="font-medium text-slate-900">{item.value}</span>
      </p>
    </div>
  )
}

interface CenterLabelProps {
  cx?: number
  cy?: number
  total: number
}

function CenterLabel({ cx = 0, cy = 0, total }: CenterLabelProps) {
  return (
    <>
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-slate-900 text-2xl font-bold"
        style={{ fontSize: 24, fontWeight: 700, fill: '#112627' }}
      >
        {total}
      </text>
      <text
        x={cx}
        y={cy + 16}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fontSize: 12, fill: '#435959' }}
      >
        Total
      </text>
    </>
  )
}

export function BookingStatusChart({
  data,
  title = 'Bookings by Status',
}: BookingStatusChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0)

  const chartData = data.map((d) => ({
    ...d,
    name: STATUS_LABELS[d.status] ?? d.status,
    fill: STATUS_COLORS[d.status] ?? '#809898',
  }))

  return (
    <Card>
      <CardHeader>
        <h3 className="font-display text-lg font-bold text-teal-900">{title}</h3>
      </CardHeader>
      <CardBody>
        <div role="img" aria-label={`${title}: ${chartData.map((d) => `${d.name} ${d.count}`).join(', ') || 'no bookings'}`}>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={3}
              dataKey="count"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} stroke="none" />
              ))}
              <CenterLabel cx={undefined} cy={undefined} total={total} />
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: '#435959', paddingTop: 8 }}
              iconType="circle"
              iconSize={8}
            />
          </PieChart>
        </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  )
}
