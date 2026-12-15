import type { Metadata } from 'next'
import { Checkout } from '@/widgets/order'

export const metadata: Metadata = { title: 'Đơn của bạn', robots: { index: false } }
export default async function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  return <div className="shell pt-32"><Checkout orderId={(await params).orderId} /></div>
}
