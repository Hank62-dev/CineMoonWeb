import Link from 'next/link'
import { navigation } from '@/shared/config/navigation'

export function SiteFooter() {
  return (
    <footer className="mt-28 overflow-hidden bg-moon text-primary-foreground">
      <div className="shell pt-14 pb-8">
        <p className="font-display text-[clamp(2.1rem,7.600vw,6.700rem)] leading-[1.020] font-bold tracking-[-0.05em]">Be happy,<br />be a moon</p>
        <div className="mt-12 flex flex-wrap justify-between gap-x-16 gap-y-8">
          <nav aria-label="Cuối trang" className="flex flex-wrap gap-x-7 gap-y-3">
            {navigation.map(({ href, label }) => <Link key={href} href={href} className="font-semibold underline-offset-4 hover:underline">{label}</Link>)}
          </nav>
          <p className="max-w-[60ch] text-sm [&_a]:underline">
            Dự án demo, không bán vé thật. Trailer và ảnh phim từ <a href="https://kinocheck.com">KinoCheck</a>, thông tin phim từ <a href="https://www.wikidata.org">Wikidata</a>, nội dung phim từ <a href="https://vi.wikipedia.org">Wikipedia</a> theo giấy phép <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.vi">CC BY-SA 4.0</a>.
          </p>
        </div>
      </div>
    </footer>
  )
}
