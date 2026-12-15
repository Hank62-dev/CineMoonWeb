import { describe, expect, it } from 'vitest'
import { registerSchema } from '@/features/auth/model/forms'
import { byCinema, daysOf } from '@/features/pick-showtime/model/group'
import { ApiError, messageOf } from '@/shared/api/problem'
import { dayKey, formatRuntime } from '@/shared/lib/format'
import { litPath, moonName, moonPhase } from '@/shared/lib/moon'

describe('moon', () => {
  it.each([['2024-04-08T18:21:00Z', 0], ['2025-09-07T18:09:00Z', 0.5], ['2024-01-25T17:54:00Z', 0.5]])('places the eclipse of %s at %d', (at, phase) => {
    const distance = Math.abs(moonPhase(new Date(at)) - phase)
    expect(Math.min(distance, 1 - distance)).toBeLessThan(0.035)
  })
  it('names phases and draws finite shapes', () => {
    expect(moonName(0.99)).toBe('Trăng non')
    expect(moonName(0.5)).toBe('Trăng tròn')
    for (let p = 0; p < 1; p += 0.05) expect(litPath(p)).not.toMatch(/NaN|Infinity/)
  })
})
describe('dates', () => {
  it('uses the day in Vietnam', () => expect(dayKey('2026-12-15T18:30:00Z')).toBe('2026-12-16'))
  it.each([[99, '1 giờ 39 phút'], [120, '2 giờ'], [45, '45 phút']])('%d minutes is %s', (m, text) => expect(formatRuntime(m)).toBe(text))
})
it('groups showtimes by day and cinema', () => {
  const base = { movieId: 'm', auditoriumName: 'Phòng 1', format: '2D' as const }
  const shows = [{ ...base, id: '1', cinemaId: 'hue', startsAt: '2026-12-15T12:00:00Z' }, { ...base, id: '2', cinemaId: 'hue', startsAt: '2026-12-15T18:00:00Z' }]
  expect(daysOf(shows).map((d) => d.key)).toEqual(['2026-12-15', '2026-12-16'])
  expect(byCinema(shows, [{ id: 'hue', name: 'Huế', city: 'Huế' }, { id: 'x', name: 'X', city: 'X' }], '2026-12-16').map((g) => g.times.map((t) => t.id))).toEqual([['2']])
})
it('keeps server failures out of messages', async () => {
  expect((await ApiError.from(Response.json({ title: 'Internal server error' }, { status: 500 }))).message).toContain('Chưa kết nối')
  expect(messageOf(await ApiError.from(Response.json({ title: 'Ghế đã có người', seats: ['A1'] }, { status: 409 })))).toBe('Ghế đã có người')
})
it('explains what is wrong with a registration', () => {
  expect(registerSchema.safeParse({ name: ' ', email: 'x', password: 'ngan' }).error!.issues.map((i) => i.path[0])).toEqual(['name', 'email', 'password'])
})
