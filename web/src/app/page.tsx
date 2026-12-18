import Link from 'next/link'
import { FilmReel } from '@/entities/movie'
import { getProgramme } from '@/entities/movie/server'
import { Button } from '@/shared/ui/button'
import { IconNext } from '@/shared/ui/icons'
import { MemberCard, Perks } from '@/widgets/membership'
import { GlassHero } from '@/widgets/glass-hero'
import { ReleasePanes } from '@/widgets/programme'
import { QuickBooking } from '@/widgets/quick-booking'

export const dynamic = 'force-dynamic'
const IN_HERO = 5
const ON_HOME = 9
const heading = 'poster text-[clamp(3rem,8.5vw,8.5rem)] '

export default async function HomePage() {
  const { nowShowing, comingSoon } = await getProgramme()
  return (
    <>
      <GlassHero movies={nowShowing.slice(0, IN_HERO)} />
      {nowShowing.length === 0
        ? <p className="shell pt-40 text-xl">Rạp đang cập nhật lịch phim. Quay lại sau ít phút nhé.</p>
        : (
          <section className="pt-28">
            <div className="shell flex flex-wrap items-end justify-between gap-6"><h2 className={heading}>Đang sáng đèn</h2><Button asChild variant="outline" size="lg"><Link href="/phim">Xem cả {nowShowing.length} phim<IconNext /></Link></Button></div>
            <FilmReel movies={nowShowing.slice(IN_HERO, IN_HERO + ON_HOME)} />
          </section>
        )}
      <div className="py-36 sm:py-48"><QuickBooking movies={nowShowing.map(({ id, title }) => ({ id, title }))} /></div>
      {comingSoon.length > 0 && <section aria-label="Sắp chiếu"><div className="shell pb-12"><h2 className={heading}>Sắp chiếu</h2></div><ReleasePanes movies={comingSoon} /></section>}
      <section className="shell pt-32">
        <h2 className={heading}>Một thẻ, hai hạng</h2>
        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-24"><MemberCard /><Perks /></div>
      </section>
    </>
  )
}
