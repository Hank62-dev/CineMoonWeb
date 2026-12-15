import { cn } from 'cn'

/** Text whose words come up one after another. Screen readers get it as one piece. */
export function Rise({ text, className }: { text: string; className?: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className={cn('rise', className)}>
        {text.split(' ').map((word, i) => <span key={i}><span style={{ '--i': i } as React.CSSProperties}>{word}&nbsp;</span></span>)}
      </span>
    </>
  )
}
