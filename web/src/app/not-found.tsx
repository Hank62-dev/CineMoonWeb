import Link from 'next/link'
import { Button } from '@/shared/ui/button'

export default function NotFound() {
  return <div className="shell grid justify-items-start gap-5 pt-24"><h1 className="text-4xl font-bold">Trang này không có ở đây</h1><p className="text-muted-foreground">Phim có thể đã rời rạp, hoặc đường dẫn bị sai.</p><Button asChild><Link href="/phim">Xem phim đang chiếu</Link></Button></div>
}
