import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-slate-100 text-slate-800',
        secondary: 'bg-slate-200 text-slate-700',
        success: 'bg-parrot-100 text-parrot-800',
        warning: 'bg-marigold-100 text-marigold-900',
        danger: 'bg-red-100 text-red-800',
        info: 'bg-teal-100 text-teal-800',
        indigo: 'bg-teal-100 text-teal-800',
        magenta: 'bg-magenta-100 text-magenta-800',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {children}
    </span>
  )
}
