import { useRef, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../lib/utils'

interface TiltCardProps {
  children: ReactNode
  className?: string
  /** Max rotation in degrees on each axis. */
  max?: number
  /** Freeze the tilt (e.g. while the card is being dragged). */
  disabled?: boolean
}

/**
 * Pointer-tracked 3D tilt. Writes rotation + glare coordinates into CSS custom
 * properties; the actual transforms live in index.css (.tilt3d / .glare).
 */
export default function TiltCard({ children, className, max = 9, disabled = false }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || disabled) return
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    el.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${((0.5 - py) * 2 * max).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }

  return (
    <div
      ref={ref}
      onMouseMove={disabled ? undefined : handleMove}
      onMouseLeave={disabled ? undefined : handleLeave}
      className={cn('tilt3d', className)}
    >
      {children}
    </div>
  )
}
