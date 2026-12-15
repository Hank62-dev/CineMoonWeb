'use client'

import { motion, useReducedMotion } from 'motion/react'

const CRATERS = [[-0.52, 0.42, 0.13], [0.55, 0.5, 0.17], [0.2, -0.66, 0.1], [-0.6, -0.4, 0.08], [0.05, 0.74, 0.07]] as const
const SPRING = { type: 'spring', stiffness: 130, damping: 15 } as const

export interface Attention { /** Where the caret is, from 0 to 1. */ at: number; /** Password fields are private. */ secret: boolean; watching: boolean }

/** Reads along with what you type, and slips behind an eclipse while you enter a password. */
export function AuthMoon({ attention: { at, secret, watching }, className }: { attention: Attention; className?: string }) {
  const still = useReducedMotion()
  const move = still ? { duration: 0 } : SPRING
  const look = { x: watching ? (at - 0.5) * 0.34 : 0, y: watching ? 0.13 : 0 }
  return (
    <svg viewBox="-1.15 -1.15 2.3 2.3" aria-hidden className={className}>
      <defs><clipPath id="auth-moon"><circle r="1" /></clipPath></defs>
      <circle r="1.13" className="fill-moon/15" />
      <g clipPath="url(#auth-moon)">
        <circle r="1" className="fill-moon" />
        {CRATERS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#eec25c" />)}
        <motion.g animate={look} transition={move}>
          {[-0.27, 0.27].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="-0.06" rx="0.15" ry="0.2" fill="#fff" />
              <motion.circle cy={-0.06} r="0.085" fill="#1c0942" initial={false} animate={{ cx: x + (watching ? (at - 0.5) * 0.13 : 0), cy: watching ? 0.02 : -0.06 }} transition={move} />
            </g>
          ))}
          <motion.path fill="none" stroke="#1c0942" strokeWidth="0.055" strokeLinecap="round" initial={false} animate={{ d: secret ? 'M-0.1 0.34 Q0 0.34 0.1 0.34' : 'M-0.17 0.3 Q0 0.46 0.17 0.3' }} transition={move} />
        </motion.g>
        <motion.circle r="1.06" className="fill-velvet" initial={false} animate={{ cx: secret ? 0.16 : 2.2, cy: secret ? -0.07 : -0.7 }} transition={still ? { duration: 0 } : { type: 'spring', stiffness: 60, damping: 14 }} />
      </g>
    </svg>
  )
}
