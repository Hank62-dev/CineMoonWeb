import { litPath } from '@/shared/lib/moon'

/** A moon that grows from new to full as `fill` goes from 0 to 1. A thin crescent always shows. */
export function FillingMoon({ fill, className }: { fill: number; className?: string }) {
  return (
    <svg viewBox="-1 -1 2 2" aria-hidden className={className}>
      <circle r="1" className="fill-night" />
      <path d={litPath(Math.min(0.4999, Math.max(0.09, fill / 2)))} className="fill-moon" />
    </svg>
  )
}
