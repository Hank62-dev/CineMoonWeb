'use client'

import { cn } from 'cn'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useRef, useState } from 'react'
import type { Movie } from '@/entities/movie'
import { formatRuntime } from '@/shared/lib/format'
import { petalClip, shapeOf } from '@/shared/lib/petals'
import { useWebGL } from '@/shared/lib/use-webgl'
import { Button } from '@/shared/ui/button'
import { IconPlay, IconTicket } from '@/shared/ui/icons'
import { Rise } from '@/shared/ui/rise'

const GlassScene = dynamic(() => import('./GlassScene'), { ssr: false })
/** Longer titles get smaller letters, so every one fills about the same space. */
const sizeOf = (title: string) => (title.length < 12 ? 'text-[clamp(3.6rem,10.5vw,11rem)]' : title.length < 24 ? 'text-[clamp(3rem,7.4vw,8rem)]' : 'text-[clamp(2.4rem,5.2vw,5.5rem)]')

/** Each film sits in its own shape of glass. Picking one sends a wave of colour over the window; scrolling goes through the glass into the film. */
export function GlassHero({ movies }: { movies: Movie[] }) {
  const [index, setIndex] = useState(0)
  const [sceneReady, setSceneReady] = useState(false)
  const webgl = useWebGL()
  const markReady = useCallback(() => setSceneReady(true), [])
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const dive = useSpring(useTransform(scrollYProgress, [0, 0.85], [0, 1]), { stiffness: 160, damping: 32 })
  const shade = useTransform(dive, [0.05, 0.5], [0, 1])
  const hint = useTransform(dive, [0, 0.15], [1, 0])
  const movie = movies[index]
  if (!movie) return null

  return (
    <section ref={section} className="relative h-[230svh]">
      <h1 className="sr-only">CineMoon, đặt vé xem phim</h1>
      <div className="sticky top-0 h-svh min-h-[36rem] overflow-hidden">
        <Image src={movie.backdropUrl} alt="" fill priority sizes="100vw" className={cn('object-cover opacity-30 transition-opacity duration-700', sceneReady && 'opacity-0')} />
        {webgl && <GlassScene image={movie.backdropUrl} shape={shapeOf(index)} dive={dive} onReady={markReady} />}
        <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-[radial-gradient(110%_95%_at_0%_100%,var(--background)_12%,color-mix(in_srgb,var(--background)_72%,transparent)_42%,transparent_78%),linear-gradient(to_top,var(--background),transparent_45%)]" />

        <div className="shell pointer-events-none absolute inset-x-0 bottom-0 pb-8 sm:pb-12 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          <div aria-live="polite">
            <h2 key={movie.id} className={cn('max-w-[11ch] leading-[0.9]', sizeOf(movie.title))}><Rise text={movie.title} /></h2>
            <p className="mt-5 max-w-[36ch] text-lg font-medium sm:text-xl">{movie.genres.slice(0, 3).join(', ')}{movie.runtimeMinutes ? `. ${formatRuntime(movie.runtimeMinutes)}` : ''}</p>
          </div>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href={`/phim/${movie.slug}#suat-chieu`}><IconTicket />Đặt vé</Link></Button>
              <Button asChild size="lg" variant="glass"><Link href={`/phim/${movie.slug}`}><IconPlay />Xem trailer</Link></Button>
            </div>
            <div role="group" aria-label="Chọn phim nổi bật" className="glass flex gap-1.5 rounded-full p-2 sm:gap-2">
              {movies.map((m, i) => (
                <button key={m.id} type="button" aria-label={m.title} aria-pressed={i === index} onClick={() => setIndex(i)} className="group relative size-13 rounded-full transition-[background-color] duration-500 focus-visible:outline-3 focus-visible:outline-ring aria-pressed:bg-foreground sm:size-17">
                  {/* The picture is cut to the same shape as its glass. */}
                  <span style={{ clipPath: petalClip(shapeOf(i)) }} className="absolute inset-1.5 overflow-hidden transition-[rotate,scale] duration-700 ease-out group-hover:scale-110 group-hover:rotate-45 group-aria-pressed:scale-90">
                    <Image src={m.backdropUrl} alt="" fill sizes="140px" className="scale-[1.36] object-cover" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <motion.p style={{ opacity: hint }} aria-hidden className="pointer-events-none absolute right-10 bottom-36 hidden font-display text-lg font-bold lg:block">Cuộn để đi xuyên qua kính</motion.p>
      </div>
    </section>
  )
}
