const FRAME = /^(https:\/\/i\.ytimg\.com\/vi\/[^/]+\/)maxres(\d\.jpg)$/
const SMALL_WIDTH = 320

/**
 * Picks the closest size YouTube keeps of a trailer frame, and leaves other addresses alone.
 * next/image uses this because Vercel Services does not serve /_next/image.
 */
export default function loadImage({ src, width }: { src: string; width: number }): string {
  return width <= SMALL_WIDTH ? src.replace(FRAME, '$1mq$2') : src
}
