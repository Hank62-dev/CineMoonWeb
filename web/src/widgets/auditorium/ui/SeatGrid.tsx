import { cn } from 'cn'
import { formatMoney } from '@/shared/lib/format'
import { rowLetter, seatId } from '../model/seats'

interface Props {
  rows: number; seatsPerRow: number; premiumRows: string[]; taken: Set<string>; selected: string[]
  prices: { standard: number; premium: number }
  onToggle: (seat: string) => void
}

/** The full seat plan as ordinary buttons, for keyboards, screen readers and small screens. */
export function SeatGrid({ rows, seatsPerRow, premiumRows, taken, selected, prices, onToggle }: Props) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
      <div className="mx-auto w-max">
        <div aria-hidden className="mx-auto mb-5 h-2 w-4/5 rounded-[100%] bg-ice shadow-[0_0_1.5rem_var(--ice)]" />
        <p className="sr-only">Màn hình ở phía trước hàng A.</p>
        {Array.from({ length: rows }, (_, row) => {
          const letter = rowLetter(row)
          const premium = premiumRows.includes(letter)
          return (
            <div key={letter} role="group" aria-label={`Hàng ${letter}`} className="flex items-center gap-1 py-0.5">
              <span aria-hidden className="w-5 text-sm text-muted-foreground">{letter}</span>
              {Array.from({ length: seatsPerRow }, (_, column) => {
                const seat = seatId(row, column)
                const chosen = selected.includes(seat)
                return (
                  <button key={seat} type="button" disabled={taken.has(seat) && !chosen} aria-pressed={chosen} onClick={() => onToggle(seat)}
                    aria-label={taken.has(seat) && !chosen ? `Ghế ${seat}, đã có người` : `Ghế ${seat}, ${formatMoney(premium ? prices.premium : prices.standard)}`}
                    className={cn('h-8 w-8 rounded-t-lg rounded-b-sm text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ice',
                      column === Math.ceil(seatsPerRow / 2) - 1 && 'mr-4',
                      chosen ? 'bg-moon text-primary-foreground' : premium ? 'bg-[#8d70e8] text-[#160b30] hover:bg-ice' : 'bg-plum text-foreground hover:bg-[#6a41c4]',
                      'disabled:bg-transparent disabled:text-transparent disabled:ring-1 disabled:ring-white/15 disabled:ring-inset')}>
                    {column + 1}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}
