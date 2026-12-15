/** A same-origin, resized copy of a remote picture. WebGL refuses pictures from other sites. */
export const resized = (url: string, width: 828 | 1200 | 1920) => `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=75`
