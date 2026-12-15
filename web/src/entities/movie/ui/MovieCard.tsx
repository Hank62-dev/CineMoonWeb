import Image from 'next/image'
import Link from 'next/link'
import { cn } from 'cn'
import { formatRuntime } from '@/shared/lib/format'
import type { Movie } from '../model/movie'

export function MovieCard({ movie, large = false }: { movie: Movie; large?: boolean }) {
  return (
    <Link href={`/phim/${movie.slug}`} className={cn('group block rounded-lg', large && 'sm:col-span-2 sm:row-span-2')}>
      <div className="relative aspect-[2.35] overflow-hidden rounded-lg bg-velvet">
        <Image src={movie.backdropUrl} alt="" fill sizes={large ? '(min-width: 1024px) 840px, 100vw' : '(min-width: 1024px) 410px, (min-width: 640px) 50vw, 100vw'}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
      </div>
      <h3 className={cn('mt-3 font-semibold text-balance group-hover:text-moon', large ? 'text-2xl' : 'text-lg leading-snug')}>{movie.title}</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">
        {movie.genres.slice(0, 2).join(', ')}{movie.runtimeMinutes ? `, ${formatRuntime(movie.runtimeMinutes)}` : ''}
      </p>
    </Link>
  )
}
