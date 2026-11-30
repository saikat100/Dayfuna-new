import { cn } from '@/lib/utils'

interface PageBandProps {
  title: string
  description?: React.ReactNode
  /** optional content on the right (actions, counts) */
  aside?: React.ReactNode
  className?: string
  children?: React.ReactNode
}

/** Teal field header for public pages. Sits under the fixed navbar. */
export function PageBand({ title, description, aside, className, children }: PageBandProps) {
  return (
    <header className={cn('bg-teal-900 text-white pt-28 pb-0 lg:pt-32', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-4xl md:text-5xl font-extrabold text-marigold-400 leading-tight">{title}</h1>
            {description && <p className="text-teal-100 text-lg mt-2 max-w-2xl">{description}</p>}
          </div>
          {aside}
        </div>
        {children}
      </div>
      <div className="bunting mt-9" aria-hidden="true" />
    </header>
  )
}

export default PageBand
