'use client'

import { cn } from 'cn'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useMemo, useRef, useState } from 'react'
import type { Movie } from '@/entities/movie'
import { useWebGL } from '@/shared/lib/use-webgl'
import { Button } from '@/shared/ui/button'
import { IconBack, IconDown, IconNext, IconTicket, IconUp } from '@/shared/ui/icons'
import { Rise } from '@/shared/ui/rise'
import type { DomeHandle } from './DomeScene'

const DomeScene = dynamic(() => import('./DomeScene'), { ssr: false })

/** Films cover the inside of a dome and you look around. */
export function FilmDome({ movies }: { movies: Movie[] }) {
  const webgl = useWebGL()
  const [index, setIndex] = useState(0)
  const handle = useRef<DomeHandle>(null)
  const open = useRef<HTMLAnchorElement>(null)
  const urls = useMemo(() => movies.map((m) => m.backdropUrl), [movies])
  const press = useCallback(() => open.current?.click(), [])
  const movie = movies[index]
  if (!movie) return <p className="shell pt-40 text-xl">Rạp đang cập nhật lịch phim. Quay lại sau ít phút nhé.</p>
  const arrows = [['Phim bên trái', IconBack, -1, 0], ['Hàng trên', IconUp, 0, -1], ['Hàng dưới', IconDown, 0, 1], ['Phim bên phải', IconNext, 1, 0]] as const
  return (
    <section aria-label="Vòm phim" className="relative h-svh min-h-[36rem] overflow-hidden">
      {webgl ? <DomeScene urls={urls} handle={handle} onNear={setIndex} onPress={press} /> : <Image src={movie.backdropUrl} alt="" fill priority sizes="100vw" className="object-cover opacity-60" />}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-linear-to-b from-background/85 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-background via-background/70 via-55% to-transparent pt-24 pb-8 sm:pb-12 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <div className="shell flex flex-wrap items-end justify-between gap-6">
          <div className="min-h-40" aria-live="polite">
            <h2 key={movie.id} className={cn('max-w-[16ch] leading-[0.9]', movie.title.length > 24 ? 'text-[clamp(2.2rem,5.2vw,5.5rem)]' : 'text-[clamp(3rem,8vw,8.5rem)]')}><Rise text={movie.title} /></h2>
            <div className="mt-5 flex flex-wrap items-center gap-5"><Button asChild><Link ref={open} href={`/phim/${movie.slug}`}><IconTicket />Vào phim này</Link></Button><p className="text-lg">{movie.genres.slice(0, 3).join(', ')}</p></div>
          </div>
          {webgl && <div className="hidden sm:block"><p aria-hidden className="mb-3 text-right font-display text-lg font-bold text-cobalt">Kéo để nhìn quanh</p><div className="flex justify-end gap-2">{arrows.map(([label, Icon, step, row]) => <Button key={label} size="icon" variant="outline" aria-label={label} onClick={() => handle.current?.look(step, row)}><Icon className="size-6" /></Button>)}</div></div>}
        </div>
      </div>
    </section>
  )
}
