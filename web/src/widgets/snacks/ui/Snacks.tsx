'use client'

import { useRef, useState } from 'react'
import { AuthDialog } from '@/features/auth'
import { SnackOrder } from '@/features/order-snacks'

export function Snacks() {
  const next = useRef<() => void>(null)
  const [signingIn, setSigningIn] = useState(false)
  return (
    <>
      <SnackOrder signIn={(then) => { next.current = then; setSigningIn(true) }} />
      <AuthDialog reason="Đăng nhập để đặt món. Các món bạn chọn vẫn còn ở đây." open={signingIn} onOpenChange={setSigningIn} onDone={() => { setSigningIn(false); next.current?.() }} />
    </>
  )
}
