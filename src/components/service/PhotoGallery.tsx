import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'
import { PaintedFrame } from '@/components/frame/PaintedFrame'
import { cn } from '@/lib/utils'

interface PhotoGalleryProps {
  photos: string[]
  title: string
  /** Letter shown when the listing has no photo at all. */
  fallbackLetter?: string
}

/** Hero photo, a strip of thumbnails and a full-screen viewer. Nothing is ever drawn over a photo. */
export function PhotoGallery({ photos, title, fallbackLetter = 'D' }: PhotoGalleryProps) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLElement | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const count = photos.length

  const go = useCallback((n: number) => setIndex(((n % count) + count) % count), [count])

  const openViewer = (i: number, el: HTMLElement) => {
    openerRef.current = el
    setIndex(i)
    setOpen(true)
  }

  const closeViewer = useCallback(() => {
    setOpen(false)
    openerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeViewer()
      else if (e.key === 'ArrowRight') go(index + 1)
      else if (e.key === 'ArrowLeft') go(index - 1)
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(count - 1)
      else if (e.key === 'Tab') {
        // keep focus on the viewer's own controls
        const nodes = document.querySelectorAll<HTMLElement>('[data-lightbox] button')
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, index, count, go, closeViewer])

  if (count === 0) {
    return (
      <PaintedFrame compact paint="marigold">
        <div className="aspect-[16/10] w-full bg-teal-700 flex items-center justify-center">
          <span className="text-marigold-300 font-display text-7xl font-extrabold select-none" aria-hidden="true">
            {fallbackLetter}
          </span>
        </div>
      </PaintedFrame>
    )
  }

  return (
    <div className="space-y-3">
      <PaintedFrame compact paint="marigold">
        <button
          type="button"
          onClick={(e) => openViewer(index, e.currentTarget)}
          aria-label={`Open photo ${index + 1} of ${count} full screen`}
          className="block w-full aspect-[16/10] bg-teal-100 cursor-zoom-in"
        >
          <img src={photos[index]} alt={`${title}, photo ${index + 1} of ${count}`} className="w-full h-full object-cover" />
        </button>
      </PaintedFrame>

      {count > 1 && (
        <div className="flex items-center gap-3">
          <ul className="flex-1 min-w-0 flex gap-2 overflow-x-auto py-1 list-none" aria-label="Photos">
            {photos.map((src, i) => (
              <li key={src + i} className="flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  className={cn(
                    'block w-20 h-14 sm:w-24 sm:h-16 rounded-lg overflow-hidden bg-teal-100 border-2',
                    i === index ? 'border-marigold-500 ring-2 ring-marigold-300' : 'border-transparent opacity-80 hover:opacity-100'
                  )}
                >
                  <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={(e) => openViewer(index, e.currentTarget)}
            className="flex-shrink-0 min-h-11 inline-flex items-center gap-2 px-4 rounded-xl border-2 border-teal-600/40 bg-white text-teal-800 text-sm font-bold hover:bg-teal-50"
          >
            <Images className="w-4 h-4" aria-hidden="true" />
            All {count} photos
          </button>
        </div>
      )}

      {open &&
        createPortal(
          <div
            data-lightbox
            role="dialog"
            aria-modal="true"
            aria-label={`${title} photos`}
            className="fixed inset-0 z-[80] bg-teal-950/95 flex flex-col"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 text-white">
              <p className="text-sm font-semibold" role="status" aria-live="polite">
                Photo {index + 1} of {count}
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={closeViewer}
                aria-label="Close photos"
                className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-white/15"
              >
                <X className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-16">
              <img
                src={photos[index]}
                alt={`${title}, photo ${index + 1} of ${count}`}
                className="max-w-full max-h-full object-contain"
              />
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => go(index - 1)}
                    aria-label="Previous photo"
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white text-teal-900 flex items-center justify-center hover:bg-marigold-300"
                  >
                    <ChevronLeft className="w-6 h-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(index + 1)}
                    aria-label="Next photo"
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white text-teal-900 flex items-center justify-center hover:bg-marigold-300"
                  >
                    <ChevronRight className="w-6 h-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {count > 1 && (
              <ul className="flex gap-2 overflow-x-auto px-4 py-3 justify-center list-none">
                {photos.map((src, i) => (
                  <li key={src + i} className="flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show photo ${i + 1}`}
                      aria-current={i === index ? 'true' : undefined}
                      className={cn(
                        'block w-16 h-12 rounded-md overflow-hidden border-2',
                        i === index ? 'border-marigold-400' : 'border-transparent opacity-60 hover:opacity-100'
                      )}
                    >
                      <img src={src} alt="" className="w-full h-full object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>,
          document.body
        )}
    </div>
  )
}

export default PhotoGallery
