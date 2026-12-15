'use client'

import { cn } from 'cn'
import Image from 'next/image'
import type { Order } from '@/entities/order'
import { formatClock, formatDate, formatMoney } from '@/shared/lib/format'
import { litPath } from '@/shared/lib/moon'
import { useTilt } from '@/shared/lib/use-tilt'

const PHASES = 36
/** The order code written in moons: every letter and digit has its own phase. */
function MoonCode({ code }: { code: string }) {
  return (
    <span aria-hidden className="flex flex-wrap gap-1">
      {[...code.replace(/\W/g, '')].map((char, i) => <svg key={i} viewBox="-1 -1 2 2" className="size-5"><circle r="1" fill="#1c0942" /><path d={litPath(0.04 + (Number.parseInt(char, 36) / PHASES) * 0.92)} className="fill-moon" /></svg>)}
    </span>
  )
}

/** A paid order, ready to show at the counter. The foil changes colour as the ticket is turned. */
export function Ticket({ order }: { order: Order }) {
  const { showtime, seats, products } = order
  const tilt = useTilt<HTMLElement>()
  const title = showtime?.movie.title ?? 'Bắp nước nhận tại quầy'
  return (
    <div className="[perspective:1400px]">
      <article {...tilt} className="ticket relative grid overflow-hidden rounded-3xl rotate-x-(--rx) rotate-y-(--ry) bg-moon text-[#1c0942] transition-transform duration-300 ease-out sm:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="relative isolate flex min-h-80 flex-col justify-end overflow-hidden p-6 sm:p-9">
          {showtime && <><Image src={showtime.movie.backdropUrl} alt="" fill sizes="(min-width: 640px) 60rem, 180vw" className="-z-20 scale-[1.36] object-cover" /><span className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/55 to-night/5" /></>}
          <span aria-hidden className={cn('foil absolute inset-0 -z-10', showtime && 'opacity-30 mix-blend-color-dodge')} />
          <h3 className={cn('poster max-w-[16ch] text-balance', title.length > 24 ? 'text-[length:clamp(1.9rem,4vw,3.25rem)]' : 'text-[length:clamp(2.5rem,6vw,5rem)]', showtime && 'text-milk')}>{title}</h3>
          <dl className={cn('mt-6 flex flex-wrap gap-x-8 gap-y-4 [&_dd]:text-lg [&_dd]:font-semibold [&_dt]:text-sm', showtime && 'text-milk')}>
            <div><dt>Rạp</dt><dd>{order.cinemaName}</dd></div>
            {showtime && <><div><dt>Phòng</dt><dd>{showtime.auditoriumName}, {showtime.format}</dd></div><div><dt>Giờ chiếu</dt><dd>{formatClock(showtime.startsAt)}, {formatDate(showtime.startsAt)}</dd></div></>}
            {products.length > 0 && <div><dt>Bắp nước</dt><dd>{products.map((p) => `${p.quantity} ${p.name}`).join(', ')}</dd></div>}
          </dl>
        </div>
        <div className="relative flex h-46 flex-col justify-between overflow-hidden border-t-4 border-dotted border-[#1c0942]/50 p-6 sm:h-auto sm:border-t-0 sm:border-l-4 sm:p-7">
          <span aria-hidden className="foil absolute inset-0" />
          <div className="relative flex justify-between gap-4 sm:block">
            {seats.length > 0 && <div><p className="text-sm">Ghế</p><p className={cn('poster', seats.length > 3 ? 'text-3xl' : 'text-5xl')}>{seats.map((s) => s.seat).join(' ')}</p></div>}
            <p className="text-lg font-semibold tabular-nums sm:mt-3">{formatMoney(order.total)}</p>
          </div>
          <div className="relative"><MoonCode code={order.code} /><p className="mt-2 text-sm">Mã nhận vé</p><p className="poster text-2xl">{order.code}</p></div>
        </div>
      </article>
    </div>
  )
}
