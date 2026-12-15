import type { Metadata } from 'next'
import { Snacks } from '@/widgets/snacks'

export const metadata: Metadata = { title: 'Bắp nước' }
export default function SnacksPage() {
  return <Snacks />
}
