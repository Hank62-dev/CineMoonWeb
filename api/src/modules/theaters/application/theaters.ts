import type { Clock } from '../../../shared/clock.js'
import type { Auditorium, Cinema, ScreenFormat } from '../domain/auditorium.js'
import { planDay, vietnamMidnight, type PlannedShowtime } from '../domain/schedule.js'

export interface ShowtimeSummary { id: string; movieId: string; cinemaId: string; auditoriumName: string; startsAt: Date; format: ScreenFormat }
/** The little a showtime needs to say about its film. */
export interface ScreenedMovie { title: string; slug: string; backdropUrl: string }
export interface ShowtimeDetails extends ShowtimeSummary { auditorium: Auditorium; cinema: Cinema; movie: ScreenedMovie & { trailerYoutubeId: string } }

export interface TheaterRepository {
  listCinemas(): Promise<Cinema[]>
  listAuditoriumIds(): Promise<string[]>
  listShowtimes(filter: { movieId?: string; cinemaId?: string; after: Date }): Promise<ShowtimeSummary[]>
  findShowtime(id: string): Promise<ShowtimeDetails | null>
  /** Days that already have showtimes are left alone. */
  addShowtimes(planned: PlannedShowtime[]): Promise<void>
  hasShowtimesBetween(from: Date, to: Date): Promise<boolean>
}
export interface NowShowing { nowShowing(): Promise<{ id: string; runtimeMinutes: number | null; genres: string[] }[]> }

const DAYS_AHEAD = 7
const DAY_MS = 86_400_000

export class Theaters {
  constructor(private readonly theaters: TheaterRepository, private readonly catalog: NowShowing, private readonly now: Clock) {}

  cinemas(): Promise<Cinema[]> {
    return this.theaters.listCinemas()
  }
  upcoming(filter: { movieId?: string; cinemaId?: string }): Promise<ShowtimeSummary[]> {
    return this.theaters.listShowtimes({ ...filter, after: this.now() })
  }
  showtime(id: string): Promise<ShowtimeDetails | null> {
    return this.theaters.findShowtime(id)
  }

  /** Makes sure the next week has showtimes. Safe to run as often as needed. */
  async planAhead(): Promise<void> {
    const [movies, auditoriums] = await Promise.all([this.catalog.nowShowing(), this.theaters.listAuditoriumIds()])
    for (let i = 0; i < DAYS_AHEAD; i++) {
      const day = new Date(vietnamMidnight(this.now()).getTime() + i * DAY_MS)
      if (await this.theaters.hasShowtimesBetween(day, new Date(day.getTime() + DAY_MS))) continue
      await this.theaters.addShowtimes(planDay(day, auditoriums, movies))
    }
  }
}
