import { cn } from 'cn'
import { litPath, moonName, moonPhase } from '@/shared/lib/moon'

/** The real moon on a given day. */
export function MoonPhase({ date, className }: { date: Date; className?: string }) {
  const phase = moonPhase(date)
  return (
    <svg viewBox="-1.06 -1.06 2.12 2.12" role="img" aria-label={moonName(phase)} className={cn('size-6 shrink-0', className)}>
      <circle r="1" className="fill-plum" />
      <path d={litPath(phase)} className="fill-moon" />
    </svg>
  )
}
