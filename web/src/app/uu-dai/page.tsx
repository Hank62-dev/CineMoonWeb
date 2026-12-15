import type { Metadata } from 'next'
import { MemberCard, Perks, PriceDial } from '@/widgets/membership'

export const metadata: Metadata = { title: 'Ưu đãi và thành viên' }
const ALSO_HERE = ['Kidzone', 'Bowling', 'Billiards', 'Nhà hàng', 'Phòng gym', 'Nhà hát opera', 'Coffee']

export default function OffersPage() {
  return (
    <div data-light="violet" className="pt-32">
      <section className="shell">
        <h1 className="poster mb-12 text-[clamp(3.5rem,11vw,11rem)] text-milk">Giờ nào rẻ?</h1>
        <PriceDial />
        <p className="mt-16 max-w-[60ch] text-xl">Học sinh, sinh viên, giáo viên và U22 có giá <strong className="text-moon">M&apos;Student</strong> 45.000 đồng vé 2D cả tuần. Mua tại quầy và mang theo thẻ.</p>
      </section>
      <section className="shell pt-40">
        <h2 className="poster text-[clamp(3rem,8.5vw,8.5rem)] text-milk">Một thẻ, hai mặt trăng</h2>
        <p className="mt-5 max-w-[50ch] text-xl">Nghiêng thẻ để đổi hạng. Mỗi 1.000 đồng được một điểm.</p>
        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-24"><MemberCard /><Perks /></div>
      </section>
      <section className="overflow-hidden pt-40">
        <h2 className="shell text-2xl">Ngoài phòng chiếu</h2>
        <div className="marquee mt-6 flex w-max text-moon">
          {[0, 1].map((copy) => <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">{ALSO_HERE.map((place, i) => <li key={place} className={`poster px-[0.22em] text-[clamp(4rem,13vw,13rem)] whitespace-nowrap ${i % 2 ? 'text-milk' : ''}`}>{place}</li>)}</ul>)}
        </div>
      </section>
    </div>
  )
}
