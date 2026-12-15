'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Armchair, Maximize } from 'lucide-react'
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
      <div className="grid justify-items-start gap-5 py-16">
        <p className="text-lg">{missing ? "Không tìm thấy suất chiếu này. Có thể suất đã qua." : messageOf(error)}</p>
        {missing ? <Button asChild><Link href="/phim">Xem phim đang chiếu</Link></Button> : <Button onClick={() => void refetch()}>Tải lại sơ đồ ghế</Button>}
      </div>
    )
  }
  if (!data) return <div className="grid gap-6"><Skeleton className="h-12 w-2/3" /><Skeleton className="h-96" /></div>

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
    <>
      <h1 className="text-2xl font-bold sm:text-4xl"><Link href={`/phim/${showtime.movie.slug}`} className="hover:text-moon">{showtime.movie.title}</Link></h1>
      <p className="mt-2 text-muted-foreground">{formatClock(showtime.startsAt)} {weekday}, {date}. {showtime.cinema.name}, {showtime.auditoriumName}, {showtime.format}</p>

      <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="xl:sticky xl:top-24 xl:self-start">
          <AuditoriumView {...room} backdropUrl={showtime.movie.backdropUrl} viewFrom={viewing ? last : null}>
            {last && (
              <Button variant="secondary" onClick={() => setViewing(!viewing)}>
                {viewing ? <><Maximize />Xem cả phòng</> : <><Armchair />Ngồi thử ghế {last}</>}
              </Button>
            )}
          </AuditoriumView>
        </div>
        <div>
          <SeatGrid {...room} prices={prices} />
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[['bg-plum', `Ghế thường ${formatMoney(prices.standard)}`], ['bg-[#8d70e8]', `Ghế đẹp ${formatMoney(prices.premium)}`], ['bg-moon', 'Ghế bạn chọn'], ['ring-1 ring-inset ring-white/25', 'Đã có người']].map(([style, label]) => (
              <li key={label} className="flex items-center gap-2"><span aria-hidden className={`size-4 rounded-t-md rounded-b-xs ${style}`} />{label}</li>
            ))}
          </ul>
          {prices.offer && <p className="mt-4 text-moon">{OFFERS[prices.offer]} đã được áp dụng cho suất này.</p>}
        </div>
      </div>

      <div className="sticky bottom-4 z-20 mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-velvet p-4 shadow-2xl shadow-black/40">
        <p aria-live="polite" className="min-w-0">
          {selected.length === 0 ? 'Chọn ghế trên sơ đồ để tiếp tục.' : <><span className="text-muted-foreground">Ghế {selected.join(', ')}</span><br /><span className="text-xl font-semibold tabular-nums">{formatMoney(total)}</span></>}
        </p>
        <Button size="lg" disabled={selected.length === 0 || hold.isPending} onClick={() => hold.mutate()}>Giữ ghế 10 phút</Button>
      </div>
      <AuthDialog reason="Đăng nhập để giữ ghế. Ghế bạn chọn vẫn còn ở đây." open={signingIn} onOpenChange={setSigningIn} onDone={() => { setSigningIn(false); hold.mutate() }} />
    </>
  )
}
