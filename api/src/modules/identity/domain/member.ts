export type Tier = 'guest' | 'friend' | 'vip'
export interface Member { id: string; email: string; name: string; points: number; ticketsBought: number }

const FRIEND_TICKETS = 2
const VIP_POINTS = 10_000
const DONG_PER_POINT = 1_000
const CONCESSION_DISCOUNT: Record<Tier, number> = { guest: 0, friend: 10, vip: 15 }

export function tierOf({ points, ticketsBought }: Pick<Member, 'points' | 'ticketsBought'>): Tier {
  if (ticketsBought < FRIEND_TICKETS) return 'guest'
  return points >= VIP_POINTS ? 'vip' : 'friend'
}
/** Percent off popcorn and drinks. */
export const concessionDiscount = (tier: Tier) => CONCESSION_DISCOUNT[tier]
export const pointsFor = (totalDong: number) => Math.floor(totalDong / DONG_PER_POINT)
