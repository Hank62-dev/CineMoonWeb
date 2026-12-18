import Link from 'next/link'
import { navigation } from '@/shared/config/navigation'
import { Prism } from '@/shared/ui/prism'

/** Colour behind ribbed glass closes every page. */
export function SiteFooter() {
  return (
    <footer className="relative isolate mt-28 overflow-hidden pt-[6vw]">
      <Prism className="-z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_22rem)]" />
      <div className="shell pt-16 pb-10 text-center">
        <p className="poster text-[clamp(4rem,17vw,19rem)] leading-[0.82]">Be happy,<br />be a moon</p>
        <nav aria-label="Cuối trang" className="mt-14 flex flex-wrap justify-center gap-3">
          {navigation.map(({ href, label }) => <Link key={href} href={href} className="flood flex h-13 items-center rounded-full bg-ink text-white px-7 font-semibold">{label}</Link>)}
        </nav>
        <p className="mx-auto mt-12 max-w-[70ch] text-sm font-medium [&_a]:underline">
          Dự án demo, không bán vé thật. Trailer và ảnh phim từ <a href="https://kinocheck.com">KinoCheck</a>, thông tin phim từ <a href="https://www.wikidata.org">Wikidata</a>, nội dung phim từ <a href="https://vi.wikipedia.org">Wikipedia</a> theo giấy phép <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.vi">CC BY-SA 4.0</a>.
        </p>
      </div>
    </footer>
  )
}
