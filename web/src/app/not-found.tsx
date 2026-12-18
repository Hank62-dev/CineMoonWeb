import Link from 'next/link'
import { petalClip, shapeOf } from '@/shared/lib/petals'
import { Button } from '@/shared/ui/button'
import { Prism } from '@/shared/ui/prism'

export default function NotFound() {
  return (
    <div className="relative isolate grid min-h-svh content-center overflow-hidden py-32 text-center">
      <Prism className="-z-10 opacity-45" />
      <div aria-hidden className="poster flex items-center justify-center gap-[0.04em] text-[length:min(42vw,30rem)] leading-[0.8]!">
        4<span className="relative size-[0.72em] animate-[spin_24s_linear_infinite] bg-white" style={{ clipPath: petalClip(shapeOf(1)) }}><Prism /></span>4
      </div>
      <div className="shell mt-8 grid justify-items-center gap-5"><h1 className="text-4xl sm:text-6xl">Trang này không có ở đây</h1><p className="text-lg">Phim có thể đã rời rạp, hoặc đường dẫn bị sai.</p><Button asChild size="lg"><Link href="/phim">Xem phim đang chiếu</Link></Button></div>
    </div>
  )
}
