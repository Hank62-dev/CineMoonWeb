'use client'

import { useQuery } from '@tanstack/react-query'
import dynamic from 'next/dynamic'
import { useRef, useState } from 'react'
import { productsQuery, type Basket } from '@/entities/order'
import { AuthDialog } from '@/features/auth'
import { SnackOrder } from '@/features/order-snacks'
import { useWebGL } from '@/shared/lib/use-webgl'
import { Rise } from '@/shared/ui/rise'

const PopcornScene = dynamic(() => import('./PopcornScene'), { ssr: false })

/** The bucket on the left is the basket: every combo pops more corn into it, every drink puts a cup beside it. */
export function Snacks() {
  const next = useRef<() => void>(null)
  const [signingIn, setSigningIn] = useState(false)
  const [basket, setBasket] = useState<Basket>({})
  const { data: products = [] } = useQuery(productsQuery)
  const webgl = useWebGL()
  const chosen = products.flatMap((p) => Array.from({ length: basket[p.id] ?? 0 }, () => p))
  const portions = chosen.reduce((sum, p) => sum + p.popcorn, 0)
  const cups = chosen.flatMap((p) => Array.from({ length: p.cups }, () => p.color))
  return (
    <div data-light="butter" className="lg:grid lg:grid-cols-2">
      <div className="relative h-[68svh] min-h-96 overflow-hidden lg:sticky lg:top-0 lg:h-svh">
        {/* The letters stand behind the canvas, so corn flies in front of them. */}
        <h1 className="absolute inset-x-0 top-24 text-center whitespace-nowrap text-[length:21vw] leading-[0.8]! text-[#23104f] lg:text-[length:10.6vw]"><Rise text="Bắp nước" /></h1>
        {webgl && <PopcornScene portions={portions} cups={cups} />}
      </div>
      <div className="px-5 pt-6 sm:px-10 lg:min-h-svh lg:pt-32">
        <p className="mb-6 max-w-[34ch] text-xl font-medium text-pretty">Đặt trước rồi nhận tại quầy, không phải chờ gọi món.</p>
        <SnackOrder basket={basket} onChange={setBasket} signIn={(then) => { next.current = then; setSigningIn(true) }} />
      </div>
      <AuthDialog reason="Đăng nhập để đặt món. Các món bạn chọn vẫn còn ở đây." open={signingIn} onOpenChange={setSigningIn} onDone={() => { setSigningIn(false); next.current?.() }} />
    </div>
  )
}
