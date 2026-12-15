import type { Metadata } from 'next'
import { Snacks } from '@/widgets/snacks'

export const metadata: Metadata = { title: 'Bắp nước' }
export default function SnacksPage() {
  return (
    <div className="shell pt-10">
      <h1 className="text-4xl font-bold">Bắp nước</h1>
      <p className="mt-3 mb-6 max-w-[60ch] text-muted-foreground">Đặt trước rồi nhận tại quầy, không phải chờ gọi món.</p>
      <Snacks />
    </div>
  )
}
