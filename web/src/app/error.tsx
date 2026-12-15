'use client'

import { Button } from '@/shared/ui/button'
import { FillingMoon } from '@/shared/ui/filling-moon'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="shell grid min-h-svh content-center justify-items-center gap-6 py-32 text-center"><FillingMoon fill={0} className="size-56" /><h1 className="text-5xl sm:text-7xl">Chưa tải được trang</h1><p className="text-lg">Chưa kết nối được với rạp. Thử lại sau ít giây.</p><Button size="lg" onClick={reset}>Tải lại trang</Button></div>
}
