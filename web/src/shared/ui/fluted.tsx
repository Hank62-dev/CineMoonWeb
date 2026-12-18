import { cn } from 'cn'

/** Each strip is drawn this many times wider than it is, so it has something to squeeze in. */
const SPARE = 5

interface Props { src: string; strips?: number; className?: string; style?: React.CSSProperties }
/** A film behind ribbed glass, filling its box. `--rib` sets how ribbed: 0 is clear glass, 1 breaks the film into strips. */
export function Fluted({ src, strips = 12, className, style }: Props) {
  return (
    <span aria-hidden className={cn('@container-size absolute inset-0 flex overflow-hidden', className)} style={style}>
      {Array.from({ length: strips }, (_, i) => (
        <span key={i} className="relative -mr-px min-w-0 flex-1 overflow-hidden">
          <span className="fluted absolute inset-y-0" style={{ '--strips': strips, '--from-middle': (i + 0.5) / strips - 0.5, left: `${-50 * (SPARE - 1)}%`, width: `${100 * SPARE}%`, backgroundImage: `url("${src}")` } as React.CSSProperties} />
          <span className="absolute inset-0 bg-[linear-gradient(90deg,#ffffff8c,#ffffff14_30%,#10163a00_62%,#10163a4d)]" style={{ opacity: 'var(--rib, 1)' }} />
        </span>
      ))}
    </span>
  )
}
