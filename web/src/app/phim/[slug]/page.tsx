import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getMovie } from '@/entities/movie/server'
import { ShowtimePicker } from '@/features/pick-showtime'
import { WatchTrailer } from '@/features/watch-trailer'
import { formatDate, formatRuntime } from '@/shared/lib/format'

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
      <div className="relative -mt-18 h-[min(38rem,68dvh)] overflow-hidden">
        <Image src={movie.backdropUrl} alt="" fill priority sizes="(min-width: 1024px) 100vw, 260vw" className="scale-[1.36] object-cover lg:scale-110" />
        <div className="absolute inset-0 bg-linear-to-t from-night via-night/45 to-night/30" />
        <div className="shell absolute inset-x-0 bottom-0 pb-10">
          <h1 className="max-w-4xl text-[clamp(2rem,5.200vw,4.200rem)] leading-[1.120] font-bold">{movie.title}</h1>
          <div className="mt-7"><WatchTrailer title={movie.title} youtubeId={movie.trailerYoutubeId} /></div>
        </div>
      </div>
      <div className="shell mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="max-w-[70ch] text-lg leading-relaxed">
          {movie.overview ? <p lang={inEnglish ? 'en' : undefined}>{movie.overview}</p> : <p className="text-muted-foreground">Chưa có giới thiệu tiếng Việt cho phim này.</p>}
          {movie.overview && movie.overviewUrl && <p className="mt-3 text-sm text-muted-foreground">Theo <a href={movie.overviewUrl} className="underline hover:text-foreground">Wikipedia{inEnglish && ' tiếng Anh'}</a>, CC BY-SA 4.0</p>}
        </div>
        <dl className="grid gap-3 self-start">
          {facts.map(([name, value]) => <div key={name} className="grid grid-cols-[7rem_1fr]"><dt className="text-muted-foreground">{name}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
      <section id="suat-chieu" className="shell mt-16">
        <h2 className="mb-7 text-3xl font-bold">Chọn suất chiếu</h2>
        {released ? <ShowtimePicker movieId={movie.id} /> : <p className="text-lg text-muted-foreground">Phim khởi chiếu ngày {formatDate(opens.toISOString())}. Vé mở bán từ ngày đó.</p>}
      </section>
    </>
  )
}
