'use client'

import { cn } from 'cn'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { Movie } from '@/entities/movie'
import { formatDate } from '@/shared/lib/format'
import { Fluted } from '@/shared/ui/fluted'
import { Rise } from '@/shared/ui/rise'

const PANES = 9
const MOST_FILMS = 4

/** Films to come stand behind ribbed glass, one pane for each opening day. The chosen pane slides open and clears. */
export function ReleasePanes({ movies }: { movies: Movie[] }) {
  const [active, setActive] = useState(0)
  const days = [...Map.groupBy(movies, (m) => m.releaseDate)].slice(0, PANES).map(([key, films]) => {
    const [, month, day] = key.split('-').map(Number)
    return { key, films, label: formatDate(`${key}T20:00:00+07:00`), short: `${day}.${month}` }
  })
  const opening = days[active]
  if (!opening) return null
  return (
    <div className="shell">
      <div role="group" aria-label="Ngày khởi chiếu" className="-mx-5 flex h-[26rem] gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:h-[36rem] sm:gap-3 sm:px-0">
        {days.map(({ key, films, label, short }, i) => (
          <button key={key} type="button" aria-pressed={i === active} aria-label={`${label}, ${films.length} phim`} onClick={(e) => { setActive(i); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }) }}
            className={cn('group relative min-w-18 shrink-0 basis-0 overflow-hidden rounded-[2rem] text-left shadow-[0_2rem_3rem_-2rem_#10163a80] transition-[flex-grow,min-width] duration-900 ease-out focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring sm:min-w-0 sm:shrink', i === active ? 'min-w-[72vw] grow-[7]' : 'grow hover:grow-[1.5]')}>
            <Fluted src={films[0]!.backdropUrl} strips={i === active ? 12 : 5} style={{ '--rib': i === active ? 0 : 1 } as React.CSSProperties} className="[&>span>span]:transition-[transform,opacity] [&>span>span]:duration-900 [&>span>span]:ease-out" />
            <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2px_#ffffff8c,inset_0_3px_6px_#ffffffb3]" />
            <span aria-hidden className="poster absolute bg-white/85 bottom-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-2 text-lg whitespace-nowrap sm:bottom-5 sm:text-xl">{short}</span>
          </button>
        ))}
      </div>
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <p key={opening.key} aria-live="polite" className="poster text-[clamp(3rem,7vw,6.75rem)] text-cobalt"><Rise text={opening.label.replace(/ (năm )?\d{4}$/, '').replace(/,$/, '')} /></p>
        <ul className="grid gap-1">
          {opening.films.slice(0, MOST_FILMS).map((m) => (
            <li key={m.id}>
              <Link href={`/phim/${m.slug}`} className="flood flex items-center gap-4 rounded-full py-1.5 pr-5 pl-1.5">
                <Image src={m.backdropUrl} alt="" width={128} height={128} className="size-16 shrink-0 rounded-full object-cover" />
                <span className="min-w-0"><span className="poster block truncate py-1 text-2xl sm:text-3xl">{m.title}</span><span className="block text-sm opacity-80">{m.genres.slice(0, 2).join(', ')}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
