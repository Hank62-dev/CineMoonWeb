'use client'

import { cn } from 'cn'
import Image from 'next/image'
import Link from 'next/link'
import { useId, useState } from 'react'
import type { Movie } from '@/entities/movie'
import { formatDate } from '@/shared/lib/format'
import { litPath, moonName, moonPhase } from '@/shared/lib/moon'
import { Rise } from '@/shared/ui/rise'

const NIGHTS = 12

/** Films to come, each night under the moon that will really be up. The nights travel along an arc. */
export function ReleaseSky({ movies }: { movies: Movie[] }) {
  const [active, setActive] = useState(0)
  const id = useId().replace(/\W/g, '')
  const nights = [...Map.groupBy(movies, (m) => m.releaseDate)].slice(0, NIGHTS).map(([key, films]) => {
    const date = new Date(`${key}T20:00:00+07:00`) // Evening in Vietnam.
    return { key, films, label: formatDate(date.toISOString()), phase: moonPhase(date) }
  })
  const night = nights[active]
  if (!night) return null
  return (
    <div className="relative isolate overflow-hidden bg-linear-to-b from-night via-[#2b1170] to-[#7a3fe0]">
      <div aria-hidden className="absolute -bottom-[141vw] left-1/2 -z-10 size-[160vw] -translate-x-1/2 rounded-full bg-night shadow-[0_0_7rem_#d58bff]" />
      <div className="relative h-[30rem] sm:h-[38rem]">
        {nights.map(({ key, films, label, phase }, i) => {
          const away = i - active
          const path = litPath(phase)
          return (
            <button key={key} type="button" aria-pressed={away === 0} aria-label={`${label}, ${moonName(phase)}, ${films.length} phim`} onClick={() => setActive(i)} tabIndex={Math.abs(away) > 3 ? -1 : 0}
              className={cn('absolute left-1/2 size-[min(74vw,24rem)] rounded-full transition-all duration-1000 ease-out focus-visible:outline-3 focus-visible:outline-ice', away === 0 ? 'z-10' : 'hover:brightness-125', Math.abs(away) > 4 && 'pointer-events-none opacity-0')}
              style={{ top: '3rem', transform: `translateX(-50%) rotate(${away * 17}deg)`, transformOrigin: '50% clamp(44rem, 78vw, 74rem)', scale: away === 0 ? 1 : 0.999 }}>
              <span className={cn('absolute inset-0 transition-transform duration-1000 ease-out', away !== 0 && 'scale-[0.28]')} style={{ rotate: `${-away * 17}deg` }}>
                <svg viewBox="-1 -1 2 2" aria-hidden className="absolute inset-0 overflow-visible">
                  <clipPath id={`${id}${i}`} clipPathUnits="objectBoundingBox"><path d={path} transform="translate(.5 .5) scale(.5)" /></clipPath>
                  <circle r="1" className="fill-[#1d0b47]" />
                  <path d={path} className="fill-moon" style={{ filter: 'drop-shadow(0 0 0.14px #ffe389)' }} />
                </svg>
                <span className={cn('absolute inset-0 overflow-hidden rounded-full transition-opacity duration-700', away !== 0 && 'opacity-0')} style={{ clipPath: `url(#${id}${i})` }}>
                  <Image src={films[0]!.backdropUrl} alt="" fill sizes="700px" className="scale-[1.36] object-cover" />
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="shell relative z-10 -mt-12 pb-[21vw] sm:-mt-24">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div aria-live="polite">
            <p className="text-lg font-medium text-ice">{moonName(night.phase)}</p>
            <p key={night.key} className="poster mt-2 text-[clamp(3rem,7vw,6.75rem)] text-moon"><Rise text={night.label.replace(/ (năm )?\d{4}$/, '').replace(/,$/, '')} /></p>
          </div>
          <ul className="grid gap-1">
            {night.films.slice(0, 4).map((m) => (
              <li key={m.id}>
                <Link href={`/phim/${m.slug}`} className="group flex items-center gap-4 rounded-full py-1.5 pr-5 transition-[background-color,padding] duration-500 ease-out hover:bg-moon hover:pl-2 hover:text-[#1c0942]">
                  <Image src={m.backdropUrl} alt="" width={128} height={128} className="size-16 shrink-0 rounded-full object-cover" />
                  <span className="min-w-0"><span className="poster block truncate py-1 text-2xl sm:text-3xl">{m.title}</span><span className="block text-sm opacity-80">{m.genres.slice(0, 2).join(', ')}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <input type="range" min={0} max={nights.length - 1} value={active} onChange={(e) => setActive(Number(e.target.value))} aria-label="Đêm khởi chiếu" aria-valuetext={night.label} className="moon-range mt-12 w-full" />
      </div>
    </div>
  )
}
