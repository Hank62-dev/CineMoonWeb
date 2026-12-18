import { cn } from 'cn'

const STRIPS = 18
/** Flowing colour behind ribbed glass. */
export function Prism({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('pointer-events-none absolute inset-0 flex overflow-hidden', className)}>
      {Array.from({ length: STRIPS }, (_, i) => (
        <span key={i} className="relative -ml-px min-w-0 flex-1 overflow-hidden">
          <span className="prism absolute inset-y-0 -left-[150%] w-[700%]" style={{ '--i': i } as React.CSSProperties} />
          <span className="absolute inset-0 bg-[linear-gradient(90deg,#ffffff8c,#ffffff00_45%,#10163a14)]" />
        </span>
      ))}
    </span>
  )
}
