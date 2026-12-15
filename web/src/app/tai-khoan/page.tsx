import type { Metadata } from 'next'
import { Account } from '@/widgets/account'

export const metadata: Metadata = { title: 'Tài khoản và vé' }
export default function AccountPage() {
  return <div className="shell pt-10"><Account /></div>
}
