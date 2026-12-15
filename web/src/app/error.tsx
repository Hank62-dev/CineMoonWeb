'use client'

import { Button } from '@/shared/ui/button'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="shell grid justify-items-start gap-5 pt-24"><h1 className="text-4xl font-bold">Chưa tải được trang</h1><p className="text-muted-foreground">Chưa kết nối được với rạp. Thử lại sau ít giây.</p><Button onClick={reset}>Tải lại trang</Button></div>
}
