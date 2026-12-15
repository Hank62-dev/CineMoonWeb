import type { Metadata } from 'next'
import { getProgramme } from '@/entities/movie/server'
import { FilmDome, FilmWall } from '@/widgets/film-dome'
import { ReleaseSky } from '@/widgets/programme'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Phim đang chiếu và sắp chiếu' }
const heading = 'poster text-[clamp(3rem,8.5vw,8.5rem)] text-milk'

export default async function MoviesPage() {
  const { nowShowing, comingSoon } = await getProgramme()
  return (
    <>
      <h1 className="sr-only">Phim đang chiếu và sắp chiếu</h1>
      <FilmDome movies={nowShowing} />
      <section className="pt-24"><h2 className={`shell pb-10 ${heading}`}>{nowShowing.length} phim, chọn một</h2><FilmWall movies={nowShowing} /></section>
      {comingSoon.length > 0 && <section aria-label="Sắp chiếu" className="pt-32"><div className="shell pb-6"><h2 className={heading}>Sắp chiếu</h2></div><ReleaseSky movies={comingSoon} /></section>}
    </>
  )
}
