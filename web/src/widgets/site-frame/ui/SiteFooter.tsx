import Link from 'next/link'
import { navigation } from '@/shared/config/navigation'
import { Moire } from '@/shared/ui/moire'

/** The moon coming up over the end of the page, with rings that ripple as the pointer moves. */
export function SiteFooter() {
  return (
    <footer className="relative isolate mt-28 overflow-hidden pt-[12vw] text-[#1c0942]">
      <div className="absolute top-0 left-1/2 -z-10 h-[max(160vw,90rem)] w-[max(160vw,90rem)] -translate-x-1/2 overflow-hidden rounded-full bg-moon"><Moire className="absolute inset-x-0 top-[-18%] size-full text-[#f3c446]" /></div>
      <div className="shell pt-16 pb-10 text-center">
        <p className="poster text-[clamp(4rem,17vw,19rem)] leading-[0.82]">Be happy,<br />be a moon</p>
        <nav aria-label="Cuối trang" className="mt-14 flex flex-wrap justify-center gap-3">
          {navigation.map(({ href, label }) => <Link key={href} href={href} className="eclipse flex h-13 items-center rounded-full bg-[#1c0942] px-7 font-semibold text-milk [--eclipse:var(--plum)]">{label}</Link>)}
        </nav>
        <p className="mx-auto mt-12 max-w-[70ch] text-sm font-medium [&_a]:underline">
          Dự án demo, không bán vé thật. Trailer và ảnh phim từ <a href="https://kinocheck.com">KinoCheck</a>, thông tin phim từ <a href="https://www.wikidata.org">Wikidata</a>, nội dung phim từ <a href="https://vi.wikipedia.org">Wikipedia</a> theo giấy phép <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.vi">CC BY-SA 4.0</a>.
        </p>
      </div>
    </footer>
  )
}
