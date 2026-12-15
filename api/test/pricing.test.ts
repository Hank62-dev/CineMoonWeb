import { describe, expect, it } from 'vitest'
import { slugify } from '../src/modules/catalog/domain/movie.js'
import { offerFor, seatPrices } from '../src/modules/booking/domain/pricing.js'
import { hasSeat } from '../src/modules/theaters/domain/auditorium.js'

const vn = (local: string) => new Date(`${local}:00+07:00`)
describe('offers', () => {
  it.each([
    ['2026-12-14T15:00', 'guest', 'monday'], ['2026-12-17T09:59', 'guest', 'happy-hour'], ['2026-12-17T10:00', 'guest', null],
    ['2026-12-17T22:00', 'guest', 'happy-hour'], ['2026-12-16T15:00', 'guest', null], ['2026-12-16T15:00', 'friend', 'member-day'],
    ['2029-01-01T15:00', 'guest', null], // a Monday, and New Year's Day
  ] as const)('%s for %s is %s', (at, tier, offer) => expect(offerFor(vn(at), tier)).toBe(offer))
  it('uses the published offer prices', () => {
    expect(seatPrices({ startsAt: vn('2026-12-14T15:00'), format: '2D', tier: 'guest' }).standard).toBe(45_000)
    expect(seatPrices({ startsAt: vn('2026-12-14T15:00'), format: '3D', tier: 'guest' }).standard).toBe(55_000)
  })
})
it('knows which seats exist', () => {
  const room = { rows: 8, seatsPerRow: 12 }
  expect(['A1', 'H12'].every((s) => hasSeat(room, s))).toBe(true)
  expect(['I1', 'A13', 'A0', 'A01', 'a1', ''].some((s) => hasSeat(room, s))).toBe(false)
})
it('makes readable slugs from Vietnamese titles', () => expect(slugify('Đấu trường sinh tử: Bình minh', 'tt123')).toBe('dau-truong-sinh-tu-binh-minh-123'))
