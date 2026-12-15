import type { Product } from '../model/order'

const CUP_SPOTS = [[138, 78, 1], [168, 92, 0.86], [112, 96, 0.82], [192, 104, 0.74]] as const

function Cup({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M6 -10 14 -44l12 -5" fill="none" stroke="#f7f4ff" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M-25 0h50l-7 74q-.6 5-6 5h-24q-5.400 0-6-5z" fill={color} />
      <path d="M-25 0h50l-1.500 15h-47z" fill="#ffffff" opacity=".16" />
      <rect x="-29" y="-10" width="58" height="11" rx="5.500" fill="#f7f4ff" />
      <path d="M5 29a15 15 0 1 0 6 25 12.500 12.500 0 1 1-6-25z" fill="#f9e9a9" />
    </g>
  )
}
function Popcorn({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 68)`}>
      {[[-26, -4], [-12, -16], [4, -20], [19, -13], [29, -2], [-4, -3], [13, -1]].map(([cx, cy], i) => (
        <g key={i} fill={i % 3 === 1 ? '#f2b95c' : '#f9e9a9'}><circle cx={cx} cy={cy} r="11" /><circle cx={cx! + 7} cy={cy! - 6} r="7" /></g>
      ))}
      <path d="M-40 4h80l-10 88h-60z" fill="#c6e6f7" />
      <path d="M-24 4h16l2 88h-12zM8 4h16l-6 88H6z" fill="#6a41c4" />
    </g>
  )
}
/** Drawn from the product's own data, so a new product needs no picture. */
export function ProductArt({ product: { popcorn, cups, color }, className }: { product: Product; className?: string }) {
  const first = popcorn === 0 ? [[110, 66, 1.150]] : CUP_SPOTS.slice(0, cups)
  return (
    <svg viewBox="0 0 220 172" aria-hidden className={className}>
      {Array.from({ length: popcorn }, (_, i) => <Popcorn key={i} x={popcorn > 1 ? 50 + i * 46 : 72} />)}
      {first.toReversed().map(([x, y, scale], i) => <Cup key={i} x={x!} y={y!} scale={scale!} color={color} />)}
    </svg>
  )
}
