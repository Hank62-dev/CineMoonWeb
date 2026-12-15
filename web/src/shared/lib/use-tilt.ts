'use client'

import { useRef } from 'react'

const MOST_DEGREES = 13

/** Leans an element towards the pointer. Writes --px and --py (0 to 1) and --rx, --ry for CSS to use. */
export function useTilt<T extends HTMLElement>(onTurn?: (px: number, style: CSSStyleDeclaration) => void) {
  const element = useRef<T>(null)
  const set = (px: number, py: number) => {
    const style = element.current?.style
    if (!style) return
    style.setProperty('--px', px.toFixed(3))
    style.setProperty('--py', py.toFixed(3))
    style.setProperty('--ry', `${((px - 0.5) * 2 * MOST_DEGREES).toFixed(2)}deg`)
    style.setProperty('--rx', `${((0.5 - py) * 2 * MOST_DEGREES).toFixed(2)}deg`)
    onTurn?.(px, style)
  }
  return {
    ref: element,
    onPointerMove: (e: React.PointerEvent) => { const box = e.currentTarget.getBoundingClientRect(); set((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height) },
    onPointerLeave: () => set(0.5, 0.5),
  }
}
