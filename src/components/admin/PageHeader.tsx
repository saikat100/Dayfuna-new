import { Button } from '@/components/ui/Button'

interface PageHeaderProps {
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
    icon?: React.ElementType
  }
}

/** Dashboard page header: calm, scannable. The small bunting is the only ornament. */
export function PageHeader({ title, description, action }: PageHeaderProps) {
  const ActionIcon = action?.icon

  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 mb-6 border-b border-teal-900/15">
      <div className="min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-teal-900 leading-tight">{title}</h1>
        <div className="bunting-mini mt-2" aria-hidden="true" />
        {description && <p className="text-sm text-slate-600 mt-2">{description}</p>}
      </div>

      {action && (
        <Button
          onClick={action.onClick}
          leftIcon={ActionIcon ? <ActionIcon className="w-4 h-4" /> : undefined}
          className="flex-shrink-0 self-start"
        >
          {action.label}
        </Button>
      )}
    </div>
  )
}
