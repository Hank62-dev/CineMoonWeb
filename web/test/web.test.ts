import { describe, expect, it } from 'vitest'
import { registerSchema } from '@/features/auth/model/forms'
import { byCinema, daysOf } from '@/features/pick-showtime/model/group'
import { ApiError, messageOf } from '@/shared/api/problem'
import { dayKey, formatRuntime } from '@/shared/lib/format'
import { petalClip, shapeOf, SHAPES } from '@/shared/lib/petals'

describe('glass shapes', () => {
  it.each(SHAPES)('keeps $count petals inside their box', (shape) => {
    const points = petalClip(shape).match(/-?[\d.]+(?=%)/g)!.map(Number)
    expect(Math.min(...points)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...points)).toBeLessThanOrEqual(100)
  })
  it('gives every film a shape', () => expect(shapeOf(SHAPES.length + 1)).toBe(SHAPES[1]))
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
