import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMovie } from '@/entities/movie/server'
import { ShowtimePicker } from '@/features/pick-showtime'
import { formatDate, formatRuntime } from '@/shared/lib/format'
import { FilmOpening } from '@/widgets/film-opening'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const movie = await getMovie((await params).slug)
  return movie ? { title: movie.title, ...(movie.overview && { description: movie.overview.slice(0, 160) }), openGraph: { images: [movie.backdropUrl] } } : {}
}

export default async function MoviePage({ params }: Props) {
  const movie = await getMovie((await params).slug)
  if (!movie) notFound()
  const inEnglish = movie.overviewUrl?.startsWith('https://en.') ?? false
  const opens = new Date(`${movie.releaseDate}T00:00:00+07:00`)
  const released = opens <= new Date()
  const facts = [
    ['Khởi chiếu', formatDate(opens.toISOString())], ['Thời lượng', movie.runtimeMinutes && formatRuntime(movie.runtimeMinutes)],
    ['Thể loại', movie.genres.join(', ')], ['Quốc gia', movie.country], ['Tên gốc', movie.originalTitle !== movie.title && movie.originalTitle],
  ].filter((fact): fact is [string, string] => !!fact[1])
  return (
    <>
      <FilmOpening movie={movie} />
      <div className="shell grid gap-x-20 gap-y-14 pt-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div>
          {movie.overview ? <p lang={inEnglish ? 'en' : undefined} className="text-[clamp(1.35rem,2.1vw,2.1rem)] leading-[1.45] font-medium text-pretty text-milk">{movie.overview}</p> : <p className="text-2xl text-muted-foreground">Chưa có giới thiệu tiếng Việt cho phim này.</p>}
          {movie.overview && movie.overviewUrl && <p className="mt-5 text-sm text-muted-foreground">Theo <a href={movie.overviewUrl} className="underline hover:text-foreground">Wikipedia{inEnglish && ' tiếng Anh'}</a>, CC BY-SA 4.0</p>}
        </div>
        <dl className="grid content-start gap-6">
          {facts.map(([name, value]) => <div key={name}><dt className="font-medium text-ice">{name}</dt><dd className="poster mt-1 text-[clamp(1.75rem,2.8vw,2.75rem)] text-moon">{value}</dd></div>)}
        </dl>
      </div>
      <section id="suat-chieu" className="shell pt-32">
        <h2 className="poster mb-10 text-[clamp(3rem,8.5vw,8.5rem)] text-milk">{released ? 'Mấy giờ đi?' : 'Chờ trăng lên'}</h2>
        {released ? <ShowtimePicker movieId={movie.id} /> : <p className="text-2xl">Phim khởi chiếu ngày {formatDate(opens.toISOString())}. Vé mở bán từ ngày đó.</p>}
      </section>
    </>
  )
}
