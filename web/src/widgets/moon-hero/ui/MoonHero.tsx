'use client'

import { cn } from 'cn'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useRef, useState } from 'react'
import type { Movie } from '@/entities/movie'
import { formatRuntime } from '@/shared/lib/format'
import { useWebGL } from '@/shared/lib/use-webgl'
import { Button } from '@/shared/ui/button'
import { IconPlay, IconTicket } from '@/shared/ui/icons'
import { Rise } from '@/shared/ui/rise'

const MoonScene = dynamic(() => import('./MoonScene'), { ssr: false })
/** Longer titles get smaller letters, so every one fills about the same space. */
const sizeOf = (title: string) => (title.length < 12 ? 'text-[clamp(4rem,12.5vw,13rem)]' : title.length < 24 ? 'text-[clamp(3.2rem,8.6vw,9rem)]' : 'text-[clamp(2.5rem,6vw,6.25rem)]')

/** Films on the dark side of the moon. Scrolling falls into it until the film fills the window. */
export function MoonHero({ movies }: { movies: Movie[] }) {
  const [index, setIndex] = useState(0)
  const [sceneReady, setSceneReady] = useState(false)
  const webgl = useWebGL()
  const markReady = useCallback(() => setSceneReady(true), [])
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const dive = useSpring(useTransform(scrollYProgress, [0, 0.85], [0, 1]), { stiffness: 160, damping: 32 })
  const shade = useTransform(dive, [0.3, 1], [0, 1])
  const hint = useTransform(dive, [0, 0.15], [1, 0])
  const movie = movies[index]
  if (!movie) return null

  return (
    <section ref={section} className="relative h-[230svh]">
      <h1 className="sr-only">CineMoon, đặt vé xem phim</h1>
      <div className="sticky top-0 h-svh min-h-[36rem] overflow-hidden">
        <Image src={movie.backdropUrl} alt="" fill priority sizes="100vw" className={cn('object-cover opacity-50 transition-opacity duration-700', sceneReady && 'opacity-0')} />
        {webgl && <MoonScene image={movie.backdropUrl} dive={dive} onReady={markReady} />}
        <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-linear-to-t from-night via-night/30 to-transparent" />

        <div className="shell pointer-events-none absolute inset-x-0 bottom-0 pb-8 sm:pb-12 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          <div aria-live="polite">
            <h2 key={movie.id} className={cn('max-w-[13ch] leading-[0.9] text-milk', sizeOf(movie.title))}><Rise text={movie.title} /></h2>
            <p className="mt-5 max-w-[36ch] text-lg font-medium sm:text-xl">{movie.genres.slice(0, 3).join(', ')}{movie.runtimeMinutes ? `. ${formatRuntime(movie.runtimeMinutes)}` : ''}</p>
          </div>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href={`/phim/${movie.slug}#suat-chieu`}><IconTicket />Đặt vé</Link></Button>
              <Button asChild size="lg" variant="outline"><Link href={`/phim/${movie.slug}`}><IconPlay />Xem trailer</Link></Button>
            </div>
            <div role="group" aria-label="Chọn phim nổi bật" className="flex gap-3">
              {movies.map((m, i) => (
                <button key={m.id} type="button" aria-label={m.title} aria-pressed={i === index} onClick={() => setIndex(i)} className="group relative size-13 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ice sm:size-17">
                  <span className="absolute inset-0 rounded-full bg-moon" />
                  {/* The picture slides aside and leaves a crescent on the film being shown. */}
                  <span className="absolute inset-0 overflow-hidden rounded-full transition-transform duration-700 ease-out group-hover:translate-x-1 group-aria-pressed:translate-x-2.5 group-aria-pressed:scale-90">
                    <Image src={m.backdropUrl} alt="" fill sizes="140px" className="scale-[1.36] object-cover" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <motion.p style={{ opacity: hint }} aria-hidden className="pointer-events-none absolute right-10 bottom-36 hidden font-display text-lg font-bold text-moon lg:block">Cuộn để rơi vào phim</motion.p>
      </div>
    </section>
  )
}
