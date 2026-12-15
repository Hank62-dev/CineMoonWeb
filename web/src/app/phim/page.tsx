import type { Metadata } from 'next'
import { getProgramme } from '@/entities/movie/server'
import { NowShowing, ReleaseCalendar } from '@/widgets/programme'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Phim đang chiếu và sắp chiếu' }

export default async function MoviesPage() {
  const { nowShowing, comingSoon } = await getProgramme()
  return (
    <div className="shell pt-10">
      <h1 className="mb-8 text-4xl font-bold">Đang chiếu</h1>
      <NowShowing movies={nowShowing} />
      {comingSoon.length > 0 && <section className="mt-24"><h2 className="mb-8 text-3xl font-bold">Sắp chiếu</h2><ReleaseCalendar movies={comingSoon} /></section>}
    </div>
  )
}
