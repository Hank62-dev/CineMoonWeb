'use client'

import { cn } from 'cn'
import { useId } from 'react'

const WAVE = `M-4 0${Array.from({ length: 8 }, (_, i) => `q.25 ${i % 2 ? 0.09 : -0.09} .5 0t.5 0`).join('')}V2.4H-4Z`
/** A round glass vessel filled with colour up to `fill`, from 0 to 1. */
export function Vessel({ fill, className }: { fill: number; className?: string }) {
  const id = useId().replace(/\W/g, '')
  const level = 0.92 - Math.min(1, Math.max(0.04, fill)) * 1.9
  return (
    <svg viewBox="-1.06 -1.06 2.12 2.12" aria-hidden className={cn('drop-shadow-[0_1.5rem_1.8rem_#2a4bff33]', className)}>
      <defs>
        <clipPath id={`${id}c`}><circle r=".93" /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffd43b" /><stop offset=".4" stopColor="#ff7ac2" /><stop offset=".72" stopColor="#5ac8ff" /><stop offset="1" stopColor="#4fe6b0" /></linearGradient>
        <radialGradient id={`${id}s`} cx=".32" cy=".22" r=".95"><stop stopColor="#fff" stopOpacity=".95" /><stop offset=".22" stopColor="#fff" stopOpacity=".1" /><stop offset=".8" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".75" /></radialGradient>
      </defs>
      <circle r="1" fill="#ffffffb8" stroke="#fff" strokeWidth=".05" />
      <g clipPath={`url(#${id}c)`}>
        <g style={{ transform: `translateY(${level}px)`, transition: 'transform 1.4s var(--out)' }}>
          <path d={WAVE} fill={`url(#${id}g)`} opacity=".45" className="wave [animation-direction:reverse] [animation-duration:9s]" />
          <path d={WAVE} fill={`url(#${id}g)`} transform="translate(0 .05)" className="wave" />
        </g>
      </g>
      <circle r="1" fill={`url(#${id}s)`} />
    </svg>
  )
}
