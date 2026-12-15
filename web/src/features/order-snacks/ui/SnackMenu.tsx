'use client'

import { useQuery } from '@tanstack/react-query'
import { Minus, Plus } from 'lucide-react'
import { ProductArt, productsQuery, type Basket } from '@/entities/order'
import { messageOf } from '@/shared/api/problem'
import { formatMoney } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

const MOST_PER_ITEM = 20

export function SnackMenu({ basket, onChange }: { basket: Basket; onChange: (basket: Basket) => void }) {
  const { data, error, refetch } = useQuery(productsQuery)
  if (error) return <div className="grid justify-items-start gap-4"><p>{messageOf(error)}</p><Button variant="outline" onClick={() => void refetch()}>Tải lại thực đơn</Button></div>
  if (!data) return <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-36" /><Skeleton className="h-36" /></div>
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2">
      {data.map((product) => {
        const quantity = basket[product.id] ?? 0
        const set = (value: number) => onChange({ ...basket, [product.id]: value })
        return (
          <li key={product.id} className="flex items-center gap-4 border-b py-5">
            <ProductArt product={product} className="w-28 shrink-0 sm:w-32" />
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">{product.name}</h3>
              {product.description && <p className="text-sm text-muted-foreground">{product.description}</p>}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-moon tabular-nums">{formatMoney(product.price)}</span>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="icon" aria-label={`Bớt ${product.name}`} disabled={quantity === 0} onClick={() => set(quantity - 1)}><Minus /></Button>
                  <span aria-live="polite" className="w-7 text-center tabular-nums"><span className="sr-only">Số lượng {product.name}: </span>{quantity}</span>
                  <Button variant="outline" size="icon" aria-label={`Thêm ${product.name}`} disabled={quantity >= MOST_PER_ITEM} onClick={() => set(quantity + 1)}><Plus /></Button>
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
