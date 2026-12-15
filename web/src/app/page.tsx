import Link from 'next/link'
import { getProgramme } from '@/entities/movie/server'
import { Button } from '@/shared/ui/button'
import { TierCards } from '@/widgets/membership'
import { MoonHero } from '@/widgets/moon-hero'
import { NowShowing, ReleaseCalendar } from '@/widgets/programme'
import { QuickBooking } from '@/widgets/quick-booking'

export const dynamic = 'force-dynamic'
const IN_HERO = 5
const ON_HOME = 9

export default async function HomePage() {
  const { nowShowing, comingSoon } = await getProgramme()
  return (
    <>
      <MoonHero movies={nowShowing.slice(0, IN_HERO)} />
      <div className={nowShowing.length === 0 ? 'pt-28' : ''}><QuickBooking movies={nowShowing.map(({ id, title }) => ({ id, title }))} /></div>
      <section className="shell mt-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className="text-3xl font-bold sm:text-4xl">Đang chiếu</h2><Button asChild variant="outline"><Link href="/phim">Xem cả {nowShowing.length} phim</Link></Button></div>
        <NowShowing movies={nowShowing.slice(IN_HERO, IN_HERO + ON_HOME)} featureFirst />
      </section>
      {comingSoon.length > 0 && (
        <section className="shell mt-24">
          <h2 className="text-3xl font-bold sm:text-4xl">Sắp chiếu dưới trăng</h2>
          <p className="mt-3 mb-8 max-w-[60ch] text-muted-foreground">Vầng trăng cạnh mỗi ngày là trăng thật của đêm hôm đó.</p>
          <ReleaseCalendar movies={comingSoon.slice(0, 8)} />
        </section>
      )}
      <section className="shell mt-24">
        <h2 className="text-3xl font-bold sm:text-4xl">Thành viên CineMoon</h2>
        <p className="mt-3 mb-8 max-w-[60ch] text-muted-foreground">Mỗi 1.000 đồng được một điểm. Điểm càng nhiều, trăng của bạn càng tròn.</p>
        <TierCards />
      </section>
    </>
  )
}
