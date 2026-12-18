'use client'

import { cn } from 'cn'
import { motion, type MotionStyle, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import type { Movie } from '@/entities/movie'
import { WatchTrailer } from '@/features/watch-trailer'
import { Fluted } from '@/shared/ui/fluted'
import { Rise } from '@/shared/ui/rise'

/** The film fills the window, then turns to ribbed glass as the page moves on. */
export function FilmOpening({ movie }: { movie: Movie }) {
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const rib = useTransform(scrollYProgress, [0, 0.55], [0, 1])
  const title = useTransform(scrollYProgress, [0, 1], ['0%', '-45%'])
  const size = movie.title.length < 12 ? 'text-[length:clamp(4.5rem,17vw,19rem)]' : movie.title.length < 26 ? 'text-[length:clamp(3.4rem,10vw,11rem)]' : 'text-[length:clamp(2.6rem,6.8vw,7.5rem)]'
  return (
    <section ref={section} className="relative h-[115svh] min-h-[40rem]">
      <motion.div style={{ '--rib': rib } as MotionStyle} className="absolute inset-0 overflow-hidden">
        <Fluted src={movie.backdropUrl} strips={16} />
        <div className="absolute inset-0 bg-linear-to-t from-background from-8% via-background/60 via-38% to-transparent to-65%" />
        <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-background/85 to-transparent" />
      </motion.div>
      <motion.div style={{ y: title }} className="shell absolute inset-x-0 top-[100svh] -translate-y-full">
        <div className="absolute inset-x-5 bottom-10 sm:inset-x-10">
          <h1 className={cn('max-w-[14ch] leading-[0.86]', size)}><Rise text={movie.title} /></h1>
          <div className="mt-8"><WatchTrailer title={movie.title} youtubeId={movie.trailerYoutubeId} /></div>
        </div>
      </motion.div>
    </section>
  )
}
