import type { Metadata } from 'next'
import { OfferList, TierCards } from '@/widgets/membership'

export const metadata: Metadata = { title: 'Ưu đãi và thành viên' }
const ALSO_HERE = ['Kidzone', 'Bowling', 'Billiards', 'Nhà hàng', 'Phòng gym', 'Nhà hát opera', 'Coffee']

export default function OffersPage() {
  return (
    <div className="shell pt-10">
      <h1 className="text-4xl font-bold">Giá vé ưu đãi</h1>
      <p className="mt-3 mb-8 max-w-[60ch] text-muted-foreground">M&apos;Monday, M&apos;Ten và M&apos;Member được tính sẵn khi bạn chọn suất phù hợp.</p>
      <OfferList />
      <section className="mt-24"><h2 className="mb-8 text-3xl font-bold">Hai hạng thành viên</h2><TierCards /></section>
      <section className="mt-24">
        <h2 className="text-3xl font-bold">Ngoài phòng chiếu</h2>
        <p className="mt-5 max-w-4xl text-2xl leading-relaxed text-ice">Một số rạp còn có {ALSO_HERE.slice(0, -1).join(', ')} và {ALSO_HERE.at(-1)}.</p>
      </section>
    </div>
  )
}
