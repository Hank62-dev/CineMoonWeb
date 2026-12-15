import Image from 'next/image'
import type { Order } from '@/entities/order'
import { formatClock, formatDate, formatMoney } from '@/shared/lib/format'

/** A paid order, ready to show at the counter. */
export function Ticket({ order }: { order: Order }) {
  const { showtime, seats, products } = order
  return (
    <article className="overflow-hidden rounded-xl bg-moon text-primary-foreground sm:grid sm:grid-cols-[1fr_15rem]">
      <div className="p-6 sm:p-8">
        {showtime && <Image src={showtime.movie.backdropUrl} alt="" width={640} height={270} className="mb-6 aspect-[2.35] w-full rounded-lg object-cover" />}
        <h3 className="font-display text-xl leading-snug font-bold sm:text-2xl">{showtime?.movie.title ?? 'Bắp nước nhận tại quầy'}</h3>
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 [&_dd]:font-semibold [&_dt]:text-sm [&_dt]:opacity-75">
          <div><dt>Rạp</dt><dd>{order.cinemaName}</dd></div>
          {showtime && <><div><dt>Phòng</dt><dd>{showtime.auditoriumName}, {showtime.format}</dd></div><div><dt>Giờ chiếu</dt><dd>{formatClock(showtime.startsAt)}, {formatDate(showtime.startsAt)}</dd></div><div><dt>Ghế</dt><dd>{seats.map((s) => s.seat).join(', ')}</dd></div></>}
          {products.length > 0 && <div className="col-span-2"><dt>Bắp nước</dt><dd>{products.map((p) => `${p.quantity} ${p.name}`).join(', ')}</dd></div>}
        </dl>
      </div>
      <div className="relative flex flex-col justify-center gap-1 border-t-2 border-dashed border-night/40 p-6 sm:border-t-0 sm:border-l-2">
        <span aria-hidden className="absolute -top-3 -left-3 size-6 rounded-full bg-night" />
        <span aria-hidden className="absolute -top-3 -right-3 size-6 rounded-full bg-night sm:top-auto sm:right-auto sm:-bottom-3 sm:-left-3" />
        <p className="text-sm opacity-75">Mã nhận vé</p>
        <p className="font-display text-xl font-bold">{order.code}</p>
        <p className="mt-3 font-semibold tabular-nums">{formatMoney(order.total)}</p>
      </div>
    </article>
  )
}
