'use client'

import { cn } from 'cn'
import { motion, useMotionValue, useSpring } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { Movie } from '@/entities/movie'
import { petalClip, shapeOf } from '@/shared/lib/petals'

const MOST_GENRES = 8

/** Every film as one wall of type. Pointing at a name opens a drop of glass with the film in it. */
export function FilmWall({ movies }: { movies: Movie[] }) {
  const [genre, setGenre] = useState<string | null>(null)
  const [seen, setSeen] = useState<Movie | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const moonX = useSpring(x, { stiffness: 170, damping: 22 })
  const moonY = useSpring(y, { stiffness: 170, damping: 22 })
  const genres = useMemo(() => {
    const counts = new Map<string, number>()
    for (const name of movies.flatMap((m) => m.genres)) counts.set(name, (counts.get(name) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, MOST_GENRES).map(([name]) => name)
  }, [movies])
  const matches = (m: Movie) => !genre || m.genres.includes(genre)
  return (
    <div className="relative" onPointerMove={(e) => { if (e.pointerType === 'mouse') { x.set(e.clientX); y.set(e.clientY) } }} onPointerLeave={() => setSeen(null)}>
      <div role="group" aria-label="Lọc theo thể loại" className="shell flex flex-wrap gap-2">
        {[null, ...genres].map((name) => <button key={name} type="button" aria-pressed={genre === name} onClick={() => setGenre(name)} className="flood h-12 rounded-full border-2 border-current/30 px-5 font-semibold aria-pressed:border-transparent aria-pressed:bg-ink aria-pressed:text-white">{name ?? 'Mọi thể loại'}</button>)}
      </div>
      <motion.div aria-hidden style={{ x: moonX, y: moonY }} className="pointer-events-none fixed top-0 left-0 z-0 hidden md:block">
        <div style={{ clipPath: petalClip(shapeOf(seen ? movies.indexOf(seen) : 0)) }} className={cn('absolute size-[28rem] -translate-1/2 animate-[spin_30s_linear_infinite] overflow-hidden transition-[scale,opacity] duration-500 ease-out', seen ? 'scale-100 opacity-100' : 'scale-0 opacity-0')}>
          {seen && <Image key={seen.id} src={seen.backdropUrl} alt="" fill sizes="800px" className="scale-[1.36] animate-in object-cover duration-500 zoom-in-125 fade-in" />}
        </div>
      </motion.div>
      <ul className="shell relative z-10 mt-10 flex flex-col gap-y-1 md:block md:text-center">
        {movies.filter(matches).map((m, i) => (
          <li key={m.id} className="md:inline">
            <Link href={`/phim/${m.slug}`} onPointerEnter={() => setSeen(m)} onFocus={() => setSeen(m)}
              className={cn('poster flex items-center gap-4 rounded-xl py-1.5 text-[length:clamp(1.9rem,5vw,5.5rem)] leading-[1.1] transition-opacity duration-300 md:inline md:py-0', i % 3 === 1 ? 'text-muted-foreground' : i % 3 === 2 ? 'text-cobalt' : '', seen && seen.id !== m.id && 'md:opacity-25')}>
              <Image src={m.backdropUrl} alt="" width={128} height={128} className="size-14 shrink-0 rounded-full object-cover md:hidden" />{m.title}
            </Link>
            {' '}<span aria-hidden className="mx-[0.12em] hidden text-[clamp(1.9rem,5vw,5.5rem)] md:inline"><span className="inline-block size-[0.42em] rounded-full bg-cobalt align-middle" /></span>{' '}
          </li>
        ))}
      </ul>
    </div>
  )
}
