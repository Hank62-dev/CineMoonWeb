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
import { IconTicket } from '@/shared/ui/icons'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { SnackMenu } from './SnackMenu'

/** Snacks ordered ahead and collected at the counter. `signIn` opens the sign-in dialog and calls back once done. */
export function SnackOrder({ basket, onChange, signIn }: { basket: Basket; onChange: (basket: Basket) => void; signIn: (then: () => void) => void }) {
  const router = useRouter()
  const client = useQueryClient()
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
      <SnackMenu basket={basket} onChange={onChange} />
      <div className="sticky bottom-4 z-20 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-[2.25rem] bg-[#23104f] p-3 text-milk [--foreground:#fff5d6] [--input:#ffffff59] [--muted-foreground:#c9b9ee] [--primary-foreground:#1c0942] [--primary:var(--moon)]">
        <Select value={cinemaId} onValueChange={setCinemaId}>
          <SelectTrigger aria-label="Rạp nhận món" className="h-14! w-full sm:w-60"><SelectValue placeholder="Chọn rạp nhận món" /></SelectTrigger>
          <SelectContent>{cinemas.data?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
        </Select>
        <div className="flex flex-1 items-center justify-between gap-4 pl-3 sm:justify-end">
          <span className="poster text-2xl tabular-nums">{formatMoney(subtotal)}</span>
          <Button className="h-14 px-8" disabled={choices.length === 0 || !cinemaId || place.isPending} onClick={() => place.mutate()}><IconTicket />Đặt món</Button>
        </div>
      </div>
    </>
  )
}
