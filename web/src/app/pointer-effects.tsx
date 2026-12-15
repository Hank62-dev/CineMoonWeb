'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

/** Go on without the new page if it takes longer than this, so a slow answer never freezes the old one. */
const LONGEST_WAIT_MS = 2500

/** Site-wide answers to the pointer: where a button's eclipse starts, and opening the next page from the link that was pressed. */
export function PointerEffects() {
  const router = useRouter()
  const pathname = usePathname()
  const arrived = useRef<() => void>(null)
  useEffect(() => { arrived.current?.(); arrived.current = null }, [pathname])

  useEffect(() => {
    function enter(event: PointerEvent) {
      const button = (event.target as Element).closest<HTMLElement>('.eclipse')
      if (!button || button.contains(event.relatedTarget as Node | null)) return
      const box = button.getBoundingClientRect()
      button.style.setProperty('--x', `${event.clientX - box.left}px`)
      button.style.setProperty('--y', `${event.clientY - box.top}px`)
    }
    function leave(event: MouseEvent) {
      const link = (event.target as Element).closest('a')
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || !document.startViewTransition) return
      const url = new URL(link.href)
      if (url.origin !== location.origin || url.pathname === location.pathname) return
      event.preventDefault()
      const box = link.getBoundingClientRect()
      // Pressing Enter on a link reports no position.
      const [x, y] = event.detail === 0 ? [box.left + box.width / 2, box.top + box.height / 2] : [event.clientX, event.clientY]
      document.documentElement.style.setProperty('--from-x', `${x}px`)
      document.documentElement.style.setProperty('--from-y', `${y}px`)
      document.startViewTransition(() => new Promise<void>((resolve) => {
        arrived.current = resolve
        setTimeout(resolve, LONGEST_WAIT_MS)
        router.push(url.pathname + url.search + url.hash)
      }))
    }
    document.addEventListener('pointerover', enter)
    document.addEventListener('click', leave, { capture: true })
    return () => { document.removeEventListener('pointerover', enter); document.removeEventListener('click', leave, { capture: true }) }
  }, [router])
  return null
}
