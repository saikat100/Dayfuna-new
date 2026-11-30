import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import { forwardRef } from 'react'

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-xl font-bold',
    'transition-all duration-200 select-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-magenta-500',
    'disabled:opacity-50 disabled:pointer-events-none',
    'active:scale-[0.97]',
  ].join(' '),
  {
    variants: {
      variant: {
        // ── Primary: marigold enamel ────────────────────────────────────
        default: [
          'bg-marigold-400 text-teal-950',
          'border border-marigold-600/60',
          'shadow-[0_6px_12px_-4px_rgb(179_111_0/0.45),inset_0_1px_0_rgb(255_255_255/0.55)]',
          'hover:bg-marigold-300 hover:shadow-[0_8px_16px_-4px_rgb(179_111_0/0.5),inset_0_1px_0_rgb(255_255_255/0.6)]',
        ].join(' '),

        // ── Secondary ───────────────────────────────────────────────────
        secondary: [
          'bg-teal-50 text-teal-800',
          'border border-teal-200',
          'hover:bg-teal-100 hover:text-teal-900',
        ].join(' '),

        // ── Outline ─────────────────────────────────────────────────────
        outline: [
          'bg-white text-teal-700',
          'border-2 border-teal-600/40',
          'hover:bg-teal-50 hover:border-teal-600',
        ].join(' '),

        // ── Ghost ───────────────────────────────────────────────────────
        ghost: [
          'text-teal-700 bg-transparent',
          'hover:bg-teal-50',
        ].join(' '),

        // ── Ghost Neutral ───────────────────────────────────────────────
        'ghost-neutral': [
          'text-slate-600 bg-transparent',
          'hover:bg-slate-100 hover:text-slate-900',
        ].join(' '),

        // ── Destructive ─────────────────────────────────────────────────
        destructive: [
          'bg-red-600 text-white',
          'border border-red-700/40',
          'shadow-[0_6px_12px_-4px_rgb(165_44_23/0.4)]',
          'hover:bg-red-700',
        ].join(' '),

        // ── Success ─────────────────────────────────────────────────────
        success: [
          'bg-parrot-700 text-white',
          'border border-parrot-800/40',
          'shadow-[0_6px_12px_-4px_rgb(31_114_25/0.4)]',
          'hover:bg-parrot-800',
        ].join(' '),

        // ── Warning ─────────────────────────────────────────────────────
        warning: [
          'bg-marigold-200 text-marigold-900',
          'border border-marigold-500/50',
          'hover:bg-marigold-300',
        ].join(' '),

        // ── Link ────────────────────────────────────────────────────────
        link: 'text-teal-700 underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        xs:   'h-7  px-2.5 text-xs  gap-1',
        sm:   'h-8  px-3   text-xs',
        md:   'h-10 px-4   text-sm',
        lg:   'h-11 px-5   text-sm',
        xl:   'h-12 px-6   text-base',
        icon: 'h-9  w-9    text-sm',
        'icon-sm': 'h-7 w-7 text-xs',
        'icon-lg': 'h-11 w-11 text-base',
      },
    },
    defaultVariants: { variant: 'default', size: 'md' },
  }
)

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, leftIcon, rightIcon, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  )
)
Button.displayName = 'Button'

export { Button, buttonVariants }
