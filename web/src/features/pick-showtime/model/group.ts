import type { Cinema, Showtime } from '@/entities/theater'
import { dayKey } from '@/shared/lib/format'

/** One showtime per calendar day, in order. */
export function daysOf(showtimes: Showtime[]): { key: string; iso: string }[] {
  const days = new Map<string, string>()
  for (const { startsAt } of showtimes) if (!days.has(dayKey(startsAt))) days.set(dayKey(startsAt), startsAt)
  return [...days].map(([key, iso]) => ({ key, iso }))
}
export function byCinema(showtimes: Showtime[], cinemas: Cinema[], day: string) {
  return cinemas.map((cinema) => ({ cinema, times: showtimes.filter((s) => s.cinemaId === cinema.id && dayKey(s.startsAt) === day) })).filter(({ times }) => times.length > 0)
}
