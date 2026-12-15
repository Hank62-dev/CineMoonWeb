'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'motion/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { accountQuery } from '@/entities/account'
import { orderQuery, orderSchema, toChoices, type Basket, type Order } from '@/entities/order'
import { AuthForms } from '@/features/auth'
import { SnackMenu } from '@/features/order-snacks'
import { command, request } from '@/shared/api/client'
import { ApiError, messageOf } from '@/shared/api/problem'
import { formatClock, formatDay, formatMoney } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { FillingMoon } from '@/shared/ui/filling-moon'
import { IconTicket } from '@/shared/ui/icons'
import { Rise } from '@/shared/ui/rise'
import { Skeleton } from '@/shared/ui/skeleton'
import { Ticket } from './Ticket'

const HOLD_SECONDS = 600
const heading = 'text-[length:clamp(2.75rem,7.5vw,7.5rem)] leading-[0.92]! text-milk'

function useSecondsLeft(until: string) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return Math.max(0, Math.ceil((Date.parse(until) - now) / 1000))
}

function Line({ label, amount }: { label: string; amount: number }) {
  return <div className="flex justify-between gap-4 py-1.5"><dt>{label}</dt><dd className="tabular-nums">{formatMoney(amount)}</dd></div>
}

function Expired() {
  return <div className="grid justify-items-start gap-6"><FillingMoon fill={0} className="size-40" /><h1 className={heading}>Đã hết 10 phút giữ ghế</h1><p className="text-xl">Ghế đã được trả lại cho người khác. Bạn có thể chọn lại từ đầu.</p><Button asChild><Link href="/phim">Chọn phim</Link></Button></div>
}

function Payment({ order }: { order: Order }) {
  const router = useRouter()
  const client = useQueryClient()
  const left = useSecondsLeft(order.expiresAt)
  const [basket, setBasket] = useState<Basket>(() => Object.fromEntries(order.products.map((p) => [p.productId, p.quantity])))
  const key = orderQuery(order.id).queryKey
  const save = useMutation({
    scope: { id: `order-${order.id}` }, // one at a time, so the last choice wins
    mutationFn: (next: Basket) => request('PUT', `/orders/${order.id}/products`, orderSchema, toChoices(next)),
    onSuccess: (saved) => client.setQueryData(key, saved),
    onError: (error) => { setBasket(Object.fromEntries(order.products.map((p) => [p.productId, p.quantity]))); toast.error(messageOf(error)) },
  })
  const pay = useMutation({
    mutationFn: () => request('POST', `/orders/${order.id}/payment`, orderSchema),
    onSuccess: (paid) => { client.setQueryData(key, paid); void client.invalidateQueries({ queryKey: ['account'] }); void client.invalidateQueries({ queryKey: ['orders'], exact: true }); window.scrollTo({ top: 0 }) },
    onError: (error) => toast.error(messageOf(error)),
  })
  const cancel = useMutation({
    mutationFn: () => command('DELETE', `/orders/${order.id}`),
    onSuccess: () => { toast('Đã hủy đơn và trả lại ghế.'); router.push(order.showtime ? `/phim/${order.showtime.movie.slug}` : '/bap-nuoc') },
    onError: (error) => toast.error(messageOf(error)),
  })
  if (left === 0) return <Expired />

  const { showtime, seats } = order
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <section>
        <h1 className={heading}><Rise text={showtime ? 'Thêm bắp nước?' : 'Kiểm tra đơn'} /></h1>
        <div className="mt-8"><SnackMenu basket={basket} onChange={(next) => { setBasket(next); save.mutate(next) }} /></div>
      </section>
      <aside className="self-start lg:sticky lg:top-28">
        {/* The time left is a waning moon. */}
        <div className="relative z-10 mx-auto -mb-16 grid size-52 place-items-center">
          <FillingMoon fill={left / HOLD_SECONDS} className="absolute inset-0 drop-shadow-[0_0_2.5rem_#ffe38955]" />
          <p role="timer" aria-label={`Còn ${Math.floor(left / 60)} phút ${left % 60} giây để thanh toán`} className="poster relative text-6xl text-white tabular-nums mix-blend-difference">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
        </div>
        <div className="rounded-[2.5rem] bg-velvet p-7 pt-20">
          {showtime && <p><strong className="poster block text-3xl text-moon">{showtime.movie.title}</strong><span className="mt-2 block">{formatClock(showtime.startsAt)} {formatDay(showtime.startsAt).weekday}, {formatDay(showtime.startsAt).date}. {showtime.auditoriumName}</span></p>}
          <p className="mt-1">{order.cinemaName}</p>
          <dl className="mt-5">
            {seats.map((s) => <Line key={s.seat} label={`Ghế ${s.seat}`} amount={s.price} />)}
            {order.products.map((p) => <Line key={p.productId} label={`${p.quantity} ${p.name}`} amount={p.quantity * p.unitPrice} />)}
            {order.discount > 0 && <Line label="Giảm bắp nước cho thành viên" amount={-order.discount} />}
            <div className="poster mt-4 flex items-baseline justify-between text-4xl text-moon"><dt className="text-2xl">Tổng</dt><dd aria-live="polite" className="tabular-nums">{formatMoney(order.total)}</dd></div>
          </dl>
          <Button size="lg" className="mt-6 w-full" disabled={save.isPending || pay.isPending || order.total === 0} onClick={() => pay.mutate()}><IconTicket />Thanh toán thử</Button>
          <p className="mt-4 text-sm text-muted-foreground">Đây là dự án demo: không có tiền nào bị trừ và vé không dùng được ở rạp thật.</p>
          <Button variant="ghost" className="mt-2 w-full" disabled={cancel.isPending} onClick={() => cancel.mutate()}>Hủy đơn</Button>
        </div>
      </aside>
    </div>
  )
}

export function Checkout({ orderId }: { orderId: string }) {
  const { data: order, error, refetch } = useQuery(orderQuery(orderId))
  const member = useQuery(accountQuery).data
  if (error && !order) {
    if (error instanceof ApiError && error.status === 401) return <div className="mx-auto max-w-md"><h1 className="mb-6 text-center text-4xl">Đăng nhập để xem đơn</h1><AuthForms onDone={() => void refetch()} /></div>
    if (error instanceof ApiError && error.status === 404) return <div className="grid justify-items-start gap-6"><FillingMoon fill={0} className="size-40" /><h1 className={heading}>Không tìm thấy đơn này</h1><p className="text-xl">Đơn đã hủy, đã hết hạn giữ ghế, hoặc thuộc tài khoản khác.</p><Button asChild><Link href="/phim">Chọn phim</Link></Button></div>
    return <div className="grid justify-items-start gap-5 py-12"><p>{messageOf(error)}</p><Button onClick={() => void refetch()}>Tải lại đơn</Button></div>
  }
  if (!order) return <Skeleton className="h-96" />
  if (order.status === 'held') return <Payment order={order} />
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className={heading}><Rise text={order.showtime ? 'Hẹn bạn dưới ánh trăng' : 'Đã đặt món'} /></h1>
      <p className="mt-5 text-xl">Đưa mã này ở quầy.{member ? ` Bạn đang có ${member.points.toLocaleString('vi-VN')} điểm.` : ''}</p>
      <motion.div className="mt-8" style={{ transformPerspective: 1400 }} initial={{ rotateX: -70, y: 180, scale: 0.7 }} animate={{ rotateX: 0, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 15 }}>
        <Ticket order={order} />
      </motion.div>
      <Button asChild variant="outline" className="mt-8"><Link href="/tai-khoan">Xem mọi vé của tôi</Link></Button>
    </div>
  )
}
