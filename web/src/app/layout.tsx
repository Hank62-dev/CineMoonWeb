import type { Metadata, Viewport } from 'next'
import { SiteFooter, SiteHeader } from '@/widgets/site-frame'
import { PointerEffects } from './pointer-effects'
import { Providers } from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'CineMoon, đặt vé xem phim', template: '%s | CineMoon' },
  description: 'Xem phim đang chiếu, chọn ghế trong phòng chiếu 3D và giữ chỗ tại CineMoon.',
}
export const viewport: Viewport = { themeColor: '#160733' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark" data-scroll-behavior="smooth">
      <body className="flex flex-col">
        <a href="#noi-dung" className="sr-only z-50 rounded-full bg-moon px-5 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Tới nội dung chính</a>
        <Providers>
          <PointerEffects />
          <SiteHeader />
          <main id="noi-dung" className="flex-1 overflow-x-clip">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  )
}
