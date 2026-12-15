'use client'

import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { ProductArt, productsQuery, type Basket } from '@/entities/order'
import { messageOf } from '@/shared/api/problem'
import { formatMoney } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { IconMinus, IconPlus } from '@/shared/ui/icons'
import { Skeleton } from '@/shared/ui/skeleton'

const MOST_PER_ITEM = 20

export function SnackMenu({ basket, onChange }: { basket: Basket; onChange: (basket: Basket) => void }) {
  const { data, error, refetch } = useQuery(productsQuery)
  if (error) return <div className="grid justify-items-start gap-4"><p>{messageOf(error)}</p><Button variant="outline" onClick={() => void refetch()}>Tải lại thực đơn</Button></div>
  if (!data) return <div className="grid gap-4"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
  return (
    <ul className="@container">
      {data.map((product) => {
        const quantity = basket[product.id] ?? 0
        const set = (value: number) => onChange({ ...basket, [product.id]: value })
        return (
          <li key={product.id} className="group grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-4 @lg:grid-cols-[8rem_minmax(0,1fr)_auto] @lg:gap-x-6">
            <ProductArt key={quantity} product={product} className={cn('w-full origin-bottom transition-[rotate,scale] duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110', quantity > 0 && 'snack-jump')} />
            <div className="min-w-0">
              <h3 className="poster text-[length:clamp(1.8rem,7cqw,3.25rem)]">{product.name}</h3>
              {product.description && <p className="mt-1 max-w-[38ch] text-sm text-muted-foreground">{product.description}</p>}
              <p className="mt-1.5 text-lg font-semibold tabular-nums">{formatMoney(product.price)}</p>
            </div>
            <div className={cn('col-start-2 flex w-fit items-center rounded-full transition-colors duration-300 @lg:col-start-auto', quantity > 0 && 'bg-primary text-primary-foreground')}>
              <Button variant="ghost" size="icon" aria-label={`Bớt ${product.name}`} disabled={quantity === 0} onClick={() => set(quantity - 1)}><IconMinus /></Button>
              <span aria-live="polite" className="poster w-9 overflow-hidden text-center text-2xl tabular-nums"><span className="sr-only">Số lượng {product.name}: </span><span key={quantity} className="inline-block animate-in duration-300 slide-in-from-bottom-4">{quantity}</span></span>
              <Button size="icon" className="[--eclipse:var(--blush)] [--eclipse-foreground:#1c0942]" aria-label={`Thêm ${product.name}`} disabled={quantity >= MOST_PER_ITEM} onClick={() => set(quantity + 1)}><IconPlus /></Button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
