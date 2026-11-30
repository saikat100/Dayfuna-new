import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

type ColorScheme = 'indigo' | 'emerald' | 'amber' | 'red' | 'cyan' | 'violet'

interface StatsCardProps {
  title: string
  value: string | number
  change?: number
  trend?: 'up' | 'down' | 'neutral'
  icon: React.ElementType
  colorScheme?: ColorScheme
  description?: string
}

// Each scheme is a painted chip color; the card itself stays a calm white plate.
const colorMap: Record<ColorScheme, { chip: string; edge: string }> = {
  indigo:  { chip: 'bg-teal-700 text-white',        edge: 'border-teal-200' },
  emerald: { chip: 'bg-parrot-700 text-white',      edge: 'border-parrot-200' },
  amber:   { chip: 'bg-marigold-400 text-teal-950', edge: 'border-marigold-200' },
  red:     { chip: 'bg-red-600 text-white',         edge: 'border-red-200' },
  cyan:    { chip: 'bg-teal-500 text-white',        edge: 'border-teal-200' },
  violet:  { chip: 'bg-magenta-600 text-white',     edge: 'border-magenta-200' },
}

export function StatsCard({
  title,
  value,
  change,
  trend = 'neutral',
  icon: Icon,
  colorScheme = 'indigo',
  description,
}: StatsCardProps) {
  const colors = colorMap[colorScheme]
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor =
    trend === 'up'
      ? 'text-parrot-800 bg-parrot-100'
      : trend === 'down'
        ? 'text-red-800 bg-red-100'
        : 'text-slate-600 bg-slate-100'

  return (
    <div className={cn('rounded-2xl border bg-white p-5 shadow-card', colors.edge)}>
      <div className="flex items-start justify-between gap-3">
        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', colors.chip)}>
          <Icon className="w-5 h-5" />
        </div>

        {change !== undefined && (
          <div className={cn('flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full', trendColor)}>
            <TrendIcon className="w-3 h-3" />
            <span>{Math.abs(change)}%</span>
          </div>
        )}
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-slate-600 mb-1">{title}</p>
        <p className="font-display text-3xl font-bold leading-tight text-slate-900">{value}</p>
        {description && <p className="text-xs text-slate-600 mt-1">{description}</p>}
      </div>
    </div>
  )
}
