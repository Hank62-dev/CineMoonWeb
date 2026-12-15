'use client'

import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect } from 'react'
import { litPath } from '@/shared/lib/moon'

const toPhase = (fill: number) => Math.min(0.4999, Math.max(0.03, fill / 2))

/** A moon that grows from new to full as `fill` goes from 0 to 1. A thin crescent always shows. */
export function FillingMoon({ fill, className }: { fill: number; className?: string }) {
  const still = useReducedMotion()
  const phase = useSpring(toPhase(fill), { stiffness: 45, damping: 13 })
  const path = useTransform(phase, (p) => litPath(Math.min(0.4999, Math.max(0.01, p))))
  useEffect(() => { if (still) phase.jump(toPhase(fill)); else phase.set(toPhase(fill)) }, [fill, phase, still])
  return (
    <svg viewBox="-1 -1 2 2" aria-hidden className={className}>
      <circle r="1" className="fill-night" />
      <motion.path d={path} className="fill-moon" />
    </svg>
  )
}
