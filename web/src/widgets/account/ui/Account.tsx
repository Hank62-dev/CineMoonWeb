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
import { Skeleton } from '@/shared/ui/skeleton'
import { Ticket } from '@/widgets/order'

const VIP_POINTS = 10_000

function Orders() {
  const { data, error, refetch } = useQuery(ordersQuery)
  if (error) return <div className="grid justify-items-start gap-4"><p>{messageOf(error)}</p><Button variant="outline" onClick={() => void refetch()}>Tải lại vé</Button></div>
  if (!data) return <Skeleton className="h-72" />
  if (data.length === 0) return <div className="grid justify-items-start gap-5"><p className="text-muted-foreground">Bạn chưa mua vé nào.</p><Button asChild><Link href="/phim">Chọn phim</Link></Button></div>
  return <ul className="grid gap-6">{data.map((order) => <li key={order.id}><Ticket order={order} /></li>)}</ul>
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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <aside className="self-start rounded-xl bg-velvet p-7 lg:sticky lg:top-24">
        <FillingMoon fill={member.points / VIP_POINTS} className="size-28" />
        <h1 className="mt-6 text-2xl font-bold break-words">{member.name}</h1>
        <p className="mt-1 text-moon">{TIER_NAMES[member.tier]}</p>
        <p className="mt-5 text-lg tabular-nums">{member.points.toLocaleString('vi-VN')} điểm, {member.ticketsBought} vé</p>
        <p className="mt-1 text-sm text-muted-foreground">{member.tier === 'guest' ? "Mua đủ 2 vé để thành M'Friend." : missing > 0 ? `Thêm ${missing.toLocaleString('vi-VN')} điểm nữa là trăng tròn và bạn thành M'VIP.` : 'Trăng của bạn đã tròn.'}</p>
        <Button variant="outline" className="mt-6" disabled={signOut.isPending} onClick={() => signOut.mutate()}>Đăng xuất</Button>
      </aside>
      <section><h2 className="mb-6 text-2xl font-bold">Vé của tôi</h2><Orders /></section>
    </div>
  )
}

export function Account() {
  const { data: member, error, isPending, refetch } = useQuery(accountQuery)
  if (isPending) return <Skeleton className="h-96" />
  if (error) return <div className="grid justify-items-start gap-4"><p>{messageOf(error)}</p><Button onClick={() => void refetch()}>Thử lại</Button></div>
  if (member) return <Profile member={member} />
  return <div className="mx-auto max-w-md"><h1 className="mb-6 text-3xl font-bold">Tài khoản CineMoon</h1><AuthForms /></div>
}
