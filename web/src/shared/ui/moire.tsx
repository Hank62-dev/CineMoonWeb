'use client'

import { cn } from 'cn'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef } from 'react'

const RINGS = Array.from({ length: 46 }, (_, i) => (i + 1) * 11)
const rings = RINGS.map((r) => <circle key={r} r={r} />)

/** Two sets of plain rings. Shifting one against the other makes the eye see waves that are not drawn. */
export function Moire({ className }: { className?: string }) {
  const frame = useRef<SVGSVGElement>(null)
  const still = useReducedMotion()
  const x = useMotionValue(26)
  const y = useMotionValue(-18)
  const smoothX = useSpring(x, { stiffness: 40, damping: 14 })
  const smoothY = useSpring(y, { stiffness: 40, damping: 14 })
  useEffect(() => {
    if (still) return
    const follow = (e: PointerEvent) => {
      const box = frame.current!.getBoundingClientRect()
      if (box.bottom < 0 || box.top > innerHeight) return
      x.set((e.clientX / innerWidth - 0.5) * 130)
      y.set(((e.clientY - box.top) / box.height - 0.5) * 90)
    }
    addEventListener('pointermove', follow, { passive: true })
    return () => removeEventListener('pointermove', follow)
  }, [x, y, still])
  return (
    <svg ref={frame} viewBox="-300 -300 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden className={cn('pointer-events-none fill-none stroke-current [stroke-width:4.5]', className)}>
      <g>{rings}</g>
      <motion.g style={{ x: smoothX, y: smoothY }}>{rings}</motion.g>
    </svg>
  )
}
