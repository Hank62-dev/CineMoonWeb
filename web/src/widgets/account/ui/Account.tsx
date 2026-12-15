'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { toast } from 'sonner'
import { accountQuery, TIER_NAMES, type Member } from '@/entities/account'
import { ordersQuery } from '@/entities/order'
import { AuthForms } from '@/features/auth'
import { command } from '@/shared/api/client'
import { messageOf } from '@/shared/api/problem'
import { Button } from '@/shared/ui/button'
import { FillingMoon } from '@/shared/ui/filling-moon'
import { Moire } from '@/shared/ui/moire'
import { Rise } from '@/shared/ui/rise'
import { Skeleton } from '@/shared/ui/skeleton'
import { Ticket } from '@/widgets/order'

const VIP_POINTS = 10_000

function Orders() {
  const { data, error, refetch } = useQuery(ordersQuery)
  if (error) return <div className="grid justify-items-start gap-4"><p>{messageOf(error)}</p><Button variant="outline" onClick={() => void refetch()}>Tải lại vé</Button></div>
  if (!data) return <Skeleton className="h-72" />
  if (data.length === 0) return <div className="grid justify-items-start gap-5"><p className="text-2xl">Bạn chưa mua vé nào.</p><Button asChild><Link href="/phim">Chọn phim</Link></Button></div>
  return <ul className="grid gap-10">{data.map((order) => <li key={order.id}><Ticket order={order} /></li>)}</ul>
}

function Profile({ member }: { member: Member }) {
  const client = useQueryClient()
  const signOut = useMutation({
    mutationFn: () => command('DELETE', '/account/session'),
    onSuccess: () => { client.removeQueries({ queryKey: ['orders'] }); client.setQueryData(accountQuery.queryKey, null) },
    onError: (error) => toast.error(messageOf(error)),
  })
  const missing = VIP_POINTS - member.points
  return (
    <>
      <section className="relative isolate overflow-hidden bg-velvet">
        <Moire className="absolute inset-0 -z-10 size-full text-plum/70" />
        <div className="shell grid items-center gap-x-16 gap-y-10 pt-32 pb-16 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h1 className="text-[length:clamp(3rem,9vw,9rem)] leading-[0.9]! break-words text-milk"><Rise text={member.name} /></h1>
            <p className="poster mt-5 text-3xl text-moon">{TIER_NAMES[member.tier]}</p>
            <p className="mt-5 max-w-[40ch] text-lg">{member.tier === 'guest' ? "Mua đủ 2 vé để thành M'Friend." : missing > 0 ? `Thêm ${missing.toLocaleString('vi-VN')} điểm nữa là trăng tròn và bạn thành M'VIP.` : 'Trăng của bạn đã tròn.'}</p>
            <Button variant="outline" className="mt-7 bg-velvet" disabled={signOut.isPending} onClick={() => signOut.mutate()}>Đăng xuất</Button>
          </div>
          <div className="relative grid size-[min(22rem,78vw)] place-items-center justify-self-center">
            <FillingMoon fill={member.points / VIP_POINTS} className="absolute inset-0 drop-shadow-[0_0_4rem_#ffe38966]" />
            <p className="relative text-center text-white mix-blend-difference"><span className="poster block text-7xl tabular-nums">{member.points.toLocaleString('vi-VN')}</span><span className="text-lg font-semibold">điểm từ {member.ticketsBought} vé</span></p>
          </div>
        </div>
      </section>
      <section className="shell max-w-6xl pt-20"><h2 className="mb-10 text-[length:clamp(2.75rem,7vw,7rem)] text-milk">Vé của tôi</h2><Orders /></section>
    </>
  )
}

export function Account() {
  const { data: member, error, isPending, refetch } = useQuery(accountQuery)
  if (isPending) return <div className="shell pt-32"><Skeleton className="h-96" /></div>
  if (error) return <div className="shell grid justify-items-start gap-4 pt-32"><p>{messageOf(error)}</p><Button onClick={() => void refetch()}>Thử lại</Button></div>
  if (member) return <Profile member={member} />
  return (
    <div className="relative isolate -mb-24 overflow-hidden pb-40">
      <Moire className="absolute inset-0 -z-10 size-full text-velvet" />
      <div className="mx-auto max-w-lg px-5 pt-32">
        <h1 className="mb-8 text-center text-[length:clamp(2.75rem,6vw,5rem)] text-milk">Trăng đang chờ bạn</h1>
        <div className="rounded-[2.5rem] bg-velvet p-6 sm:p-9"><AuthForms /></div>
      </div>
    </div>
  )
}
