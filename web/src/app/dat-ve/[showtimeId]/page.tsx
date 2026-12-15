import type { Metadata } from 'next'
import { Booking } from '@/widgets/booking'

export const metadata: Metadata = { title: 'Chọn ghế' }
export default async function BookingPage({ params }: { params: Promise<{ showtimeId: string }> }) {
  return <Booking showtimeId={(await params).showtimeId} />
}
