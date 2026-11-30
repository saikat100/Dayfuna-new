import { cn } from '@/lib/utils'

export type PlatePaint = 'marigold' | 'magenta' | 'parrot' | 'teal'

const paintClass: Record<PlatePaint, string> = {
  marigold: '',
  magenta: 'plate-magenta',
  parrot: 'plate-parrot',
  teal: 'plate-teal',
}

/** Small eight-petal rosette drawn as SVG. Used only at plate corners. */
export function Rosette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} focusable="false">
      <g fill="var(--line)">
        {Array.from({ length: 8 }).map((_, i) => (
          <ellipse key={i} cx="12" cy="5.4" rx="3" ry="5" transform={`rotate(${i * 45} 12 12)`} />
        ))}
      </g>
      <circle cx="12" cy="12" r="5" fill="#fff" />
      <circle cx="12" cy="12" r="2.6" fill="var(--paint)" />
    </svg>
  )
}

interface PaintedFrameProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'form' | 'li'
  paint?: PlatePaint
  /** rotation in degrees */
  tilt?: number
  /** no padding and no cut corners, for photo cards */
  compact?: boolean
  swing?: boolean
  delay?: number
  bodyClassName?: string
}

export function PaintedFrame({
  as = 'div',
  paint = 'marigold',
  tilt = 0,
  compact = false,
  swing = false,
  delay = 0,
  className,
  bodyClassName,
  style,
  children,
  ...rest
}: PaintedFrameProps) {
  const Tag = as as React.ElementType
  return (
    <Tag
      className={cn('plate', paintClass[paint], compact && 'plate-compact', swing && 'plate-swing', className)}
      style={{ ['--tilt' as string]: `${tilt}deg`, ['--delay' as string]: `${delay}ms`, ...style }}
      {...rest}
    >
      <div className="plate-face">
        <div className={cn('plate-body', bodyClassName)}>{children}</div>
        <Rosette className="plate-rosette tl" />
        <Rosette className="plate-rosette tr" />
        <Rosette className="plate-rosette bl" />
        <Rosette className="plate-rosette br" />
      </div>
    </Tag>
  )
}
