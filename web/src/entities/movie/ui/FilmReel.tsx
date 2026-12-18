'use client'

import { cn } from 'cn'
import { useReducedMotion } from 'motion/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { formatRuntime } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { IconBack, IconNext, IconTicket } from '@/shared/ui/icons'
import { Fluted } from '@/shared/ui/fluted'
import { Rise } from '@/shared/ui/rise'
import type { Movie } from '../model/movie'

/** Films as a row of glass panes. The one in the middle is clear, the others turn to ribbed glass on the way out. */
export function FilmReel({ movies }: { movies: Movie[] }) {
  const track = useRef<HTMLUListElement>(null)
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)
  const [active, setActive] = useState(Math.min(2, movies.length - 1))
  const still = useReducedMotion()

  useEffect(() => {
    const list = track.current!
    const items = [...list.children] as HTMLElement[]
    let frame = 0
    function shape() {
      frame = 0
      const middle = list.scrollLeft + list.clientWidth / 2
      let nearest = 0
      let least = Infinity
      items.forEach((item, i) => {
        const places = (item.offsetLeft + item.offsetWidth / 2 - middle) / item.offsetWidth
        item.style.setProperty('--rib', Math.min(1, Math.max(0, Math.abs(places) - 0.06) * 1.25).toFixed(3))
        item.style.setProperty('--lean', Math.max(-1, Math.min(1, places)).toFixed(3))
        if (Math.abs(places) < least) { least = Math.abs(places); nearest = i }
      })
      setActive(nearest)
    }
    const queue = () => { frame ||= requestAnimationFrame(shape) }
    const first = items[Math.min(2, items.length - 1)]
    if (first) list.scrollLeft = first.offsetLeft + first.offsetWidth / 2 - list.clientWidth / 2
    shape()
    list.addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    return () => { cancelAnimationFrame(frame); list.removeEventListener('scroll', queue); removeEventListener('resize', queue) }
  }, [movies])

  const go = (index: number) => {
    const list = track.current!
    const item = list.children[Math.max(0, Math.min(movies.length - 1, index))] as HTMLElement
    list.scrollTo({ left: item.offsetLeft + item.offsetWidth / 2 - list.clientWidth / 2, behavior: still ? 'instant' : 'smooth' })
  }
  const movie = movies[active]
  if (!movie) return null
  return (
    <div>
      <ul ref={track} className="relative flex cursor-grab snap-x snap-mandatory overflow-x-auto overflow-y-hidden px-[calc(50vw-min(39vw,18rem))] pt-10 pb-20 [perspective:1600px] [scrollbar-width:none] active:cursor-grabbing"
        onPointerDown={(e) => { if (e.pointerType === 'mouse') drag.current = { x: e.clientX, from: track.current!.scrollLeft, moved: false } }}
        onPointerMove={(e) => {
          if (!drag.current) return
          const by = e.clientX - drag.current.x
          if (Math.abs(by) > 6) { drag.current.moved = true; track.current!.style.scrollSnapType = 'none' }
          if (drag.current.moved) track.current!.scrollLeft = drag.current.from - by * 1.4
        }}
        onPointerUp={() => { const was = drag.current; drag.current = null; if (was?.moved) { track.current!.style.scrollSnapType = ''; go(active) } }}
        onPointerLeave={() => { if (drag.current?.moved) { track.current!.style.scrollSnapType = ''; go(active) } drag.current = null }}
        onDragStart={(e) => e.preventDefault()}>
        {movies.map((m, i) => (
          <li key={m.id} className="w-[min(78vw,36rem)] shrink-0 snap-center px-2 sm:px-3">
            <Link href={`/phim/${m.slug}`} aria-label={m.title} draggable={false} onFocus={(e) => e.currentTarget.matches(':focus-visible') && go(i)}
              onClickCapture={(e) => { if (i !== active) { e.preventDefault(); e.stopPropagation(); go(i) } }}
              className="relative block aspect-[4/3] origin-[calc(50%-var(--lean,0)*50%)_50%] [transform:rotateY(calc(var(--lean,0)*-24deg))_scale(calc(1-var(--rib,0)*0.1))] overflow-hidden rounded-[2.5rem] shadow-[0_2.5rem_4rem_-2rem_#10163a66] focus-visible:outline-3 focus-visible:outline-ring">
              <Fluted src={m.backdropUrl} strips={14} />
              <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2px_#ffffff8c,inset_0_3px_6px_#ffffffb3,inset_0_-10px_24px_-8px_#ffffff80]" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="shell -mt-6 grid items-center gap-6 text-center md:grid-cols-[auto_1fr_auto]">
        <Button size="icon" variant="outline" aria-label="Phim trước" disabled={active === 0} onClick={() => go(active - 1)} className="hidden size-16 md:inline-flex"><IconBack className="size-7" /></Button>
        <div aria-live="polite" className="relative z-10 min-h-44">
          <h3 key={movie.id} className={cn('poster mx-auto max-w-[18ch] leading-[0.9]! ', movie.title.length > 26 ? 'text-[clamp(2.2rem,5vw,5rem)]' : 'text-[clamp(2.8rem,7.5vw,7.5rem)]')}><Rise text={movie.title} /></h3>
          <p className="mt-4 text-lg text-muted-foreground">{movie.genres.slice(0, 2).join(', ')}{movie.runtimeMinutes ? `. ${formatRuntime(movie.runtimeMinutes)}` : ''}</p>
          <Button asChild className="mt-5"><Link href={`/phim/${movie.slug}#suat-chieu`}><IconTicket />Đặt vé</Link></Button>
        </div>
        <Button size="icon" variant="outline" aria-label="Phim sau" disabled={active === movies.length - 1} onClick={() => go(active + 1)} className="hidden size-16 md:inline-flex"><IconNext className="size-7" /></Button>
      </div>
    </div>
  )
}
