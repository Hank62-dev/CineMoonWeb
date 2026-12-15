'use client'

import { cn } from 'cn'
import { AnimatePresence, motion } from 'motion/react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useState } from 'react'
import type { Movie } from '@/entities/movie'
import { formatRuntime } from '@/shared/lib/format'
import { useWebGL } from '@/shared/lib/use-webgl'
import { Button } from '@/shared/ui/button'

const MoonScene = dynamic(() => import('./MoonScene'), { ssr: false })

/** Films on offer, shown on the dark side of the moon. */
export function MoonHero({ movies }: { movies: Movie[] }) {
  const [index, setIndex] = useState(0)
  const [sceneReady, setSceneReady] = useState(false)
  const webgl = useWebGL()
  const markReady = useCallback(() => setSceneReady(true), [])
  const movie = movies[index]
  if (!movie) return null

  return (
    <section className="relative overflow-hidden">
      <h1 className="sr-only">CineMoon, đặt vé xem phim</h1>
      <div className="shell relative grid items-center pt-24 pb-10 lg:min-h-[min(50rem,94dvh)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-20">
        <div className="relative mx-auto aspect-square w-[min(88vw,24rem)] lg:order-2 lg:mr-[-6vw] lg:w-[min(50vw,46rem)]">
          <div className={cn('absolute inset-0 overflow-hidden rounded-full transition-opacity duration-500', sceneReady && 'opacity-0')}>
            <Image src={movie.backdropUrl} alt="" fill priority sizes="(min-width: 1024px) 70vw, 120vw" className="scale-[1.36] object-cover" />
            <div className="absolute inset-0 rounded-full shadow-[inset_2.5rem_0_0_var(--moon)]" />
          </div>
          {webgl && <MoonScene image={movie.backdropUrl} onReady={markReady} />}
        </div>

        <div className="relative z-10 -mt-10 lg:mt-0" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={movie.id} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.45 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
              <h2 className="text-[clamp(1.9rem,4.4vw,3.6rem)] leading-[1.14] font-bold">{movie.title}</h2>
              <p className="mt-4 text-lg text-muted-foreground">{movie.genres.slice(0, 3).join(', ')}{movie.runtimeMinutes ? `, ${formatRuntime(movie.runtimeMinutes)}` : ''}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg"><Link href={`/phim/${movie.slug}#suat-chieu`}>Đặt vé</Link></Button>
                <Button asChild size="lg" variant="outline"><Link href={`/phim/${movie.slug}`}>Xem trailer</Link></Button>
              </div>
            </motion.div>
          </AnimatePresence>
          <div role="group" aria-label="Chọn phim nổi bật" className="mt-9 flex gap-3">
            {movies.map((m, i) => (
              <button key={m.id} type="button" aria-label={m.title} aria-pressed={i === index} onClick={() => setIndex(i)}
                className="relative size-13 overflow-hidden rounded-full outline-2 outline-offset-3 outline-transparent transition-[outline-color,opacity] focus-visible:outline-ice aria-[pressed=false]:opacity-60 aria-[pressed=false]:hover:opacity-100 aria-pressed:outline-moon sm:size-15">
                <Image src={m.backdropUrl} alt="" fill sizes="120px" className="scale-[1.36] object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
