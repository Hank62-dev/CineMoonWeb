'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { orderQuery, orderSchema } from '@/entities/order'
import { seatMapQuery, type SeatMap } from '@/entities/theater'
import { AuthDialog } from '@/features/auth'
import { request } from '@/shared/api/client'
import { ApiError, messageOf } from '@/shared/api/problem'
import { formatClock, formatDay, formatMoney } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { IconRoom, IconSeat, IconTicket } from '@/shared/ui/icons'
import { Skeleton } from '@/shared/ui/skeleton'
import { AuditoriumView, SeatGrid } from '@/widgets/auditorium'

const MOST_SEATS = 8
const NO_SEATS: string[] = []
const OFFERS: Record<NonNullable<SeatMap['prices']['offer']>, string> = { monday: "Giá M'Monday", 'happy-hour': "Giá M'Ten", 'member-day': "Giá M'Member" }

export function Booking({ showtimeId }: { showtimeId: string }) {
  const router = useRouter()
  const client = useQueryClient()
  const { data, error, refetch } = useQuery(seatMapQuery(showtimeId))
  const [selected, setSelected] = useState<string[]>([])
  const [viewing, setViewing] = useState(false)
  const [signingIn, setSigningIn] = useState(false)
  const takenList = data?.taken ?? NO_SEATS
  const taken = useMemo(() => new Set(takenList), [takenList])

  const hold = useMutation({
    mutationFn: () => request('POST', '/orders', orderSchema, { showtimeId, seats: selected }),
    onSuccess: (order) => { client.setQueryData(orderQuery(order.id).queryKey, order); router.push(`/don/${order.id}`) },
    onError: (problem) => {
      if (problem instanceof ApiError && problem.status === 401) return setSigningIn(true)
      if (problem instanceof ApiError && problem.seats) setSelected((seats) => seats.filter((s) => !problem.seats!.includes(s)))
      toast.error(messageOf(problem))
      void refetch()
    },
  })

  if (error && !data) {
    const missing = error instanceof ApiError && error.status < 500
    return (
      <div className="shell grid justify-items-start gap-5 py-40">
        <p className="text-lg">{missing ? "Không tìm thấy suất chiếu này. Có thể suất đã qua." : messageOf(error)}</p>
        {missing ? <Button asChild><Link href="/phim">Xem phim đang chiếu</Link></Button> : <Button onClick={() => void refetch()}>Tải lại sơ đồ ghế</Button>}
      </div>
    )
  }
  if (!data) return <Skeleton className="h-svh rounded-none" />

  const { showtime, prices, premiumRows } = data
  const last = selected.at(-1) ?? null
  const total = selected.reduce((sum, seat) => sum + (premiumRows.includes(seat[0]!) ? prices.premium : prices.standard), 0)
  const { weekday, date } = formatDay(showtime.startsAt)
  function toggle(seat: string) {
    if (selected.includes(seat)) return setSelected(selected.filter((s) => s !== seat))
    if (taken.has(seat)) return
    if (selected.length >= MOST_SEATS) return void toast(`Mỗi lần đặt được tối đa ${MOST_SEATS} ghế.`)
    setSelected([...selected, seat])
  }
  const room = { rows: showtime.auditorium.rows, seatsPerRow: showtime.auditorium.seatsPerRow, premiumRows, taken, selected, onToggle: toggle }

  return (
    <div className="lg:grid lg:h-svh lg:min-h-[44rem] lg:grid-cols-[minmax(0,1fr)_minmax(33rem,38rem)]">
      <div className="relative">
        <AuditoriumView {...room} className="h-[62svh] lg:h-full" backdropUrl={showtime.movie.backdropUrl} trailerYoutubeId={showtime.movie.trailerYoutubeId} viewFrom={viewing ? last : null}>
          {last && <Button onClick={() => setViewing(!viewing)}>{viewing ? <><IconRoom />Xem cả phòng</> : <><IconSeat />Ngồi thử ghế {last}</>}</Button>}
        </AuditoriumView>
      </div>
      <div className="flex min-h-0 flex-col bg-velvet lg:pt-24">
        <div className="flex-1 px-5 py-8 sm:px-8 lg:overflow-y-auto lg:py-2">
          <h1 className={showtime.movie.title.length > 22 ? 'text-4xl' : 'text-5xl sm:text-6xl'}><Link href={`/phim/${showtime.movie.slug}`} className="transition-colors hover:text-moon">{showtime.movie.title}</Link></h1>
          <p className="mt-3 text-lg">{formatClock(showtime.startsAt)} {weekday}, {date}. {showtime.cinema.name}, {showtime.auditoriumName}, {showtime.format}</p>
          <div className="mt-8"><SeatGrid {...room} prices={prices} /></div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[['bg-plum', `Ghế thường ${formatMoney(prices.standard)}`], ['bg-blush', `Ghế đẹp ${formatMoney(prices.premium)}`], ['bg-moon', 'Ghế bạn chọn'], ['ring-2 ring-inset ring-white/25', 'Đã có người']].map(([style, label]) => (
              <li key={label} className="flex items-center gap-2"><span aria-hidden className={`size-4 rounded-full ${style}`} />{label}</li>
            ))}
          </ul>
          {prices.offer && <p className="mt-4 font-medium text-moon">{OFFERS[prices.offer]} đã được áp dụng cho suất này.</p>}
        </div>
        <div className="sticky bottom-0 z-20 flex items-center justify-between gap-4 bg-moon px-5 py-3 sm:py-5 text-[#1c0942] sm:px-8">
          <p aria-live="polite" className="min-w-0">
            {selected.length === 0 ? <span className="text-lg font-semibold">Chọn ghế để tiếp tục</span> : <><span className="font-medium">Ghế {selected.join(', ')}</span><br /><span className="poster text-2xl tabular-nums sm:text-3xl">{formatMoney(total)}</span></>}
          </p>
          <Button className="h-14 bg-[#1c0942] text-milk disabled:bg-[#1c0942]/20 disabled:text-[#1c0942] sm:h-16 sm:px-9" disabled={selected.length === 0 || hold.isPending} onClick={() => hold.mutate()}><IconTicket />Giữ ghế 10 phút</Button>
        </div>
      </div>
      <AuthDialog reason="Đăng nhập để giữ ghế. Ghế bạn chọn vẫn còn ở đây." open={signingIn} onOpenChange={setSigningIn} onDone={() => { setSigningIn(false); hold.mutate() }} />
    </div>
  )
}
