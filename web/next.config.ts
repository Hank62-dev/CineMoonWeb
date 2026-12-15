import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; frame-src https://www.youtube-nocookie.com" },
]

const config: NextConfig = {
  headers: async () => [{ source: '/(.*)', headers: securityHeaders }],
  images: { remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' }, { protocol: 'https', hostname: 'cdn.kinocheck.com', pathname: '/i/**' }], minimumCacheTTL: 86_400 },
}
export default config
