import Image from 'next/image'
import Link from 'next/link'
import type { Movie } from '@/entities/movie'
import { formatDate } from '@/shared/lib/format'
import { MoonPhase } from '@/shared/ui/moon-phase'

/** Films to come, by release date, each with the moon that will be up that night. */
export function ReleaseCalendar({ movies }: { movies: Movie[] }) {
  const dates = Map.groupBy(movies, (m) => m.releaseDate)
  return (
    <ol className="divide-y border-y">
      {[...dates].map(([date, films]) => {
        // Evening in Vietnam.
        const night = new Date(`${date}T20:00:00+07:00`)
        return (
          <li key={date} className="grid gap-5 py-6 md:grid-cols-[17rem_1fr]">
            <div className="flex items-center gap-4 self-start">
              <MoonPhase date={night} className="size-12" />
              <time dateTime={date} className="text-lg font-semibold">{formatDate(night.toISOString())}</time>
            </div>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {films.map((m) => (
                <li key={m.id}>
                  <Link href={`/phim/${m.slug}`} className="group flex items-center gap-4 rounded-lg">
                    <Image src={m.backdropUrl} alt="" width={144} height={81} className="aspect-[2.35] w-36 rounded-md object-cover" />
                    <span className="min-w-0"><span className="font-semibold group-hover:text-moon">{m.title}</span><span className="block text-sm text-muted-foreground">{m.genres.slice(0, 2).join(', ')}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ol>
  )
}
