import type { ScreenFormat } from '../../theaters/domain/auditorium.js'
import { concessionDiscount, type Tier } from '../../identity/domain/member.js'

const VIETNAM_OFFSET_MS = 7 * 3_600_000
const REGULAR: Record<ScreenFormat, number> = { '2D': 75_000, '3D': 95_000 }
const OFFER: Record<ScreenFormat, number> = { '2D': 45_000, '3D': 55_000 }
const PREMIUM_SEAT = 15_000
const MONDAY = 1
const WEDNESDAY = 3
/** Public holidays with a fixed date, as MM-DD. Tết and the Hùng Kings' day follow the lunar calendar and are not covered. */
const HOLIDAYS = new Set(['01-01', '04-30', '05-01', '09-02'])

export type Offer = 'monday' | 'happy-hour' | 'member-day'

/** The chain's published offers: Mondays, before 10:00 or from 22:00, and Wednesdays for members. None on holidays. */
export function offerFor(startsAt: Date, tier: Tier): Offer | null {
  const local = new Date(startsAt.getTime() + VIETNAM_OFFSET_MS)
  if (HOLIDAYS.has(local.toISOString().slice(5, 10))) return null
  if (local.getUTCDay() === MONDAY) return 'monday'
  if (local.getUTCHours() < 10 || local.getUTCHours() >= 22) return 'happy-hour'
  if (local.getUTCDay() === WEDNESDAY && tier !== 'guest') return 'member-day'
  return null
}

/** The middle third of the rows, where the picture fills the view best. */
export function isPremiumRow(rowIndex: number, rows: number): boolean {
  return rowIndex >= Math.floor(rows / 3) && rowIndex < Math.ceil((rows * 2) / 3)
}

export function seatPrices({ startsAt, format, tier }: { startsAt: Date; format: ScreenFormat; tier: Tier }) {
  const offer = offerFor(startsAt, tier)
  const standard = (offer ? OFFER : REGULAR)[format]
  return { offer, standard, premium: standard + PREMIUM_SEAT }
}

export function totals({ seats, products, tier }: { seats: number[]; products: { unitPrice: number; quantity: number }[]; tier: Tier }) {
  const concessions = products.reduce((sum, p) => sum + p.unitPrice * p.quantity, 0)
  const discount = Math.floor((concessions * concessionDiscount(tier)) / 100)
  return { discount, total: seats.reduce((sum, price) => sum + price, 0) + concessions - discount }
}
