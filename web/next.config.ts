import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; frame-src https://www.youtube-nocookie.com" },
]

const config: NextConfig = {
  headers: async () => [{ source: '/(.*)', headers: securityHeaders }],
  images: { loader: 'custom', loaderFile: './src/shared/lib/image.ts' },
}
export default config
