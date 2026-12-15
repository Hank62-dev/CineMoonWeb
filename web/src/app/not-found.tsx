import Link from 'next/link'
import { Button } from '@/shared/ui/button'
import { Moire } from '@/shared/ui/moire'

export default function NotFound() {
  return (
    <div className="relative isolate grid min-h-svh content-center overflow-hidden py-32 text-center">
      <Moire className="absolute inset-0 -z-10 size-full text-velvet" />
      <div aria-hidden className="poster flex items-center justify-center gap-[0.04em] text-[length:min(42vw,30rem)] leading-[0.8]! text-milk">
        4<span className="size-[0.68em] animate-[turn_24s_linear_infinite] rounded-full bg-moon shadow-[inset_-0.13em_-0.05em_0_#e8b94f,0_0_0.4em_#ffe38955]" />4
      </div>
      <div className="shell mt-8 grid justify-items-center gap-5"><h1 className="text-4xl sm:text-6xl">Trang này không có ở đây</h1><p className="text-lg">Phim có thể đã rời rạp, hoặc đường dẫn bị sai.</p><Button asChild size="lg"><Link href="/phim">Xem phim đang chiếu</Link></Button></div>
    </div>
  )
}
