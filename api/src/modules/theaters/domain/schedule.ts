import type { ScreenFormat } from './auditorium.js'

export interface PlannedShowtime { movieId: string; auditoriumId: string; startsAt: Date; format: ScreenFormat }
interface SchedulableMovie { id: string; runtimeMinutes: number | null; genres: string[] }

const HOUR_MS = 3_600_000
const MINUTE_MS = 60_000
const VIETNAM_OFFSET_MS = 7 * HOUR_MS
const OPENS_AT = 8.5
const LAST_START = 23
const CLEANING_MINUTES = 20
const ROUND_TO_MINUTES = 5
const USUAL_RUNTIME = 115
const THREE_D_GENRES = new Set(['Hành động', 'Khoa học viễn tưởng', 'Hoạt hình', 'Siêu anh hùng'])

export const vietnamMidnight = (at: Date) => new Date(Math.floor((at.getTime() + VIETNAM_OFFSET_MS) / (24 * HOUR_MS)) * 24 * HOUR_MS - VIETNAM_OFFSET_MS)

/**
 * Fills one day. Movies come most popular first; each screen starts at a different one, so the popular films play more often
 * and every film gets a slot. The result depends only on the input, so planning a day twice gives the same times.
 */
export function planDay(day: Date, auditoriumIds: string[], movies: SchedulableMovie[]): PlannedShowtime[] {
  if (movies.length === 0) return []
  const midnight = vietnamMidnight(day).getTime()
  const dayNumber = Math.floor((midnight + VIETNAM_OFFSET_MS) / (24 * HOUR_MS))

  return auditoriumIds.flatMap((auditoriumId, screen) => {
    const planned: PlannedShowtime[] = []
    let start = midnight + OPENS_AT * HOUR_MS + (screen % 4) * 15 * MINUTE_MS
    for (let slot = 0; start <= midnight + LAST_START * HOUR_MS; slot++) {
      // Every other slot goes to the top films, the rest rotate through the full list.
      const pool = slot % 2 === 0 ? movies.slice(0, 6) : movies
      const movie = pool[(screen * 3 + slot + dayNumber) % pool.length]!
      const canBe3D = movie.genres.some((genre) => THREE_D_GENRES.has(genre))
      planned.push({ movieId: movie.id, auditoriumId, startsAt: new Date(start), format: canBe3D && (screen + slot) % 3 === 0 ? '3D' : '2D' })
      const busy = (movie.runtimeMinutes ?? USUAL_RUNTIME) + CLEANING_MINUTES
      start += Math.ceil(busy / ROUND_TO_MINUTES) * ROUND_TO_MINUTES * MINUTE_MS
    }
    return planned
  })
}
