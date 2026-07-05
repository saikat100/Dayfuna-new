import { useState } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  rating: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  interactive?: boolean
  onChange?: (rating: number) => void
  className?: string
}

const sizeMap = { sm: 'h-3 w-3', md: 'h-4 w-4', lg: 'h-5 w-5' }

export function StarRating({ rating, max = 5, size = 'md', interactive = false, onChange, className }: StarRatingProps) {
  const [hovered, setHovered] = useState(0)
  const display = interactive && hovered ? hovered : rating

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {Array.from({ length: max }, (_, i) => {
        const filled = i + 1 <= display
        return (
          <Star
            key={i}
            className={cn(
              sizeMap[size],
              'transition-colors',
              filled ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-slate-300',
              interactive && 'cursor-pointer hover:scale-110 transition-transform'
            )}
            onMouseEnter={() => interactive && setHovered(i + 1)}
            onMouseLeave={() => interactive && setHovered(0)}
            onClick={() => interactive && onChange?.(i + 1)}
          />
        )
      })}
    </div>
  )
}
