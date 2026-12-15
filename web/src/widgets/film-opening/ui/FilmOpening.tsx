'use client'

import { cn } from 'cn'
import { motion, useScroll, useTransform } from 'motion/react'
import Image from 'next/image'
import { useRef } from 'react'
import type { Movie } from '@/entities/movie'
import { WatchTrailer } from '@/features/watch-trailer'
import { Rise } from '@/shared/ui/rise'

/** The film fills the window, then closes to a moon as the page moves on. The title passes in front and behind. */
export function FilmOpening({ movie }: { movie: Movie }) {
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const clipPath = useTransform(scrollYProgress, (t) => `circle(${110 - Math.min(1, t * 1.25) * 88}% at ${50 + t * 22}% 46%)`)
  const scale = useTransform(scrollYProgress, [0, 1], [1.38, 1.6])
  const title = useTransform(scrollYProgress, [0, 1], ['0%', '-45%'])
  const size = movie.title.length < 12 ? 'text-[length:clamp(4.5rem,17vw,19rem)]' : movie.title.length < 26 ? 'text-[length:clamp(3.4rem,10vw,11rem)]' : 'text-[length:clamp(2.6rem,6.8vw,7.5rem)]'
  return (
    <section ref={section} className="relative h-[115svh] min-h-[40rem]">
      <motion.div style={{ clipPath }} className="absolute inset-0 overflow-hidden">
        <motion.div style={{ scale }} className="absolute inset-0"><Image src={movie.backdropUrl} alt="" fill priority sizes="(min-width: 1024px) 130vw, 280vw" className="object-cover" /></motion.div>
        <div className="absolute inset-0 bg-linear-to-t from-night via-night/10 to-night/35" />
      </motion.div>
      <motion.div style={{ y: title }} className="shell absolute inset-x-0 top-[100svh] -translate-y-full">
        <div className="absolute inset-x-5 bottom-10 sm:inset-x-10">
          <h1 className={cn('max-w-[14ch] leading-[0.86] text-milk', size)}><Rise text={movie.title} /></h1>
          <div className="mt-8"><WatchTrailer title={movie.title} youtubeId={movie.trailerYoutubeId} /></div>
        </div>
      </motion.div>
    </section>
  )
}
