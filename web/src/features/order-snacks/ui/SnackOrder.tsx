'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { orderQuery, orderSchema, productsQuery, toChoices, type Basket } from '@/entities/order'
import { cinemasQuery } from '@/entities/theater'
import { request } from '@/shared/api/client'
import { ApiError, messageOf } from '@/shared/api/problem'
import { formatMoney } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { SnackMenu } from './SnackMenu'

/** Snacks ordered ahead and collected at the counter. `signIn` opens the sign-in dialog and calls back once done. */
export function SnackOrder({ signIn }: { signIn: (then: () => void) => void }) {
  const router = useRouter()
  const client = useQueryClient()
  const [basket, setBasket] = useState<Basket>({})
  const [cinemaId, setCinemaId] = useState('')
  const cinemas = useQuery(cinemasQuery)
  const products = useQuery(productsQuery)
  const choices = toChoices(basket)
  const subtotal = choices.reduce((sum, c) => sum + c.quantity * (products.data?.find((p) => p.id === c.productId)?.price ?? 0), 0)
  const place = useMutation({
    mutationFn: () => request('POST', '/orders', orderSchema, { cinemaId, products: choices }),
    onSuccess: (order) => { client.setQueryData(orderQuery(order.id).queryKey, order); router.push(`/don/${order.id}`) },
    onError: (error) => (error instanceof ApiError && error.status === 401 ? signIn(() => place.mutate()) : toast.error(messageOf(error))),
  })
  return (
    <>
      <SnackMenu basket={basket} onChange={setBasket} />
      <div className="sticky bottom-4 z-20 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-velvet p-4 shadow-2xl shadow-black/40">
        <Select value={cinemaId} onValueChange={setCinemaId}>
          <SelectTrigger aria-label="Rạp nhận món" className="h-11! w-full sm:w-64"><SelectValue placeholder="Chọn rạp nhận món" /></SelectTrigger>
          <SelectContent>{cinemas.data?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
        </Select>
        <div className="flex flex-1 items-center justify-end gap-4">
          <span className="text-lg font-semibold tabular-nums">{formatMoney(subtotal)}</span>
          <Button size="lg" disabled={choices.length === 0 || !cinemaId || place.isPending} onClick={() => place.mutate()}>Đặt món</Button>
        </div>
      </div>
    </>
  )
}
