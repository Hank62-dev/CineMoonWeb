'use client'

import { motion, useReducedMotion } from 'motion/react'

const SPRING = { type: 'spring', stiffness: 130, damping: 15 } as const
const RIBS = Array.from({ length: 9 }, (_, i) => -1.04 + i * 0.23)

export interface Attention { /** Where the caret is, from 0 to 1. */ at: number; /** Password fields are private. */ secret: boolean; watching: boolean }

/** A glass face that reads along with what you type. Ribbed glass slides in front of its eyes while you enter a password. */
export function AuthFace({ attention: { at, secret, watching }, className }: { attention: Attention; className?: string }) {
  const still = useReducedMotion()
  const move = still ? { duration: 0 } : SPRING
  const look = { x: watching ? (at - 0.5) * 0.34 : 0, y: watching ? 0.13 : 0 }
  return (
    <svg viewBox="-1.15 -1.15 2.3 2.3" aria-hidden className={className}>
      <defs>
        <clipPath id="face"><circle r="1" /></clipPath>
        <linearGradient id="face-fill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffd43b" /><stop offset=".45" stopColor="#ff8f7a" /><stop offset=".75" stopColor="#ff7ac2" /><stop offset="1" stopColor="#5ac8ff" /></linearGradient>
        <linearGradient id="face-rib"><stop stopColor="#fff" stopOpacity=".95" /><stop offset=".5" stopColor="#cfeaff" stopOpacity=".82" /><stop offset="1" stopColor="#8fc6f5" stopOpacity=".9" /></linearGradient>
      </defs>
      <g clipPath="url(#face)">
        <circle r="1" fill="url(#face-fill)" />
        <ellipse cx="-0.42" cy="-0.6" rx="0.3" ry="0.15" fill="#fff" opacity="0.75" transform="rotate(-32 -0.42 -0.6)" />
        <motion.g animate={look} transition={move}>
          {[-0.27, 0.27].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="-0.06" rx="0.15" ry="0.2" fill="#fff" />
              <motion.circle cy={-0.06} r="0.085" fill="#10163a" initial={false} animate={{ cx: x + (watching ? (at - 0.5) * 0.13 : 0), cy: watching ? 0.02 : -0.06 }} transition={move} />
            </g>
          ))}
          <motion.path fill="none" stroke="#10163a" strokeWidth="0.055" strokeLinecap="round" initial={false} animate={{ d: secret ? 'M-0.1 0.34 Q0 0.34 0.1 0.34' : 'M-0.17 0.3 Q0 0.46 0.17 0.3' }} transition={move} />
        </motion.g>
        <motion.g initial={false} animate={{ x: secret ? 0 : 2.3 }} transition={still ? { duration: 0 } : { type: 'spring', stiffness: 70, damping: 16 }}>
          {RIBS.map((x) => <rect key={x} x={x} y="-0.42" width="0.235" height="0.6" fill="url(#face-rib)" />)}
        </motion.g>
      </g>
      <circle r="0.985" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.03" />
    </svg>
  )
}
