import { and, asc, eq, gte, lt } from 'drizzle-orm'
import type { Database } from '../../../shared/database/database.js'
import { auditoriums, cinemas, movies, showtimes } from '../../../shared/database/schema.js'
import type { TheaterRepository } from '../application/theaters.js'
import type { PlannedShowtime } from '../domain/schedule.js'

const summary = {
  id: showtimes.id, movieId: showtimes.movieId, cinemaId: auditoriums.cinemaId, auditoriumName: auditoriums.name, startsAt: showtimes.startsAt, format: showtimes.format,
}

export class DrizzleTheaterRepository implements TheaterRepository {
  constructor(private readonly db: Database) {}

  listCinemas() {
    return this.db.select({ id: cinemas.id, name: cinemas.name, city: cinemas.city }).from(cinemas).orderBy(asc(cinemas.position))
  }
  async listAuditoriumIds() {
    return (await this.db.select({ id: auditoriums.id }).from(auditoriums).orderBy(asc(auditoriums.id))).map((a) => a.id)
  }
  listShowtimes({ movieId, cinemaId, after }: { movieId?: string; cinemaId?: string; after: Date }) {
    return this.db.select(summary).from(showtimes).innerJoin(auditoriums, eq(auditoriums.id, showtimes.auditoriumId))
      .where(and(gte(showtimes.startsAt, after), movieId ? eq(showtimes.movieId, movieId) : undefined, cinemaId ? eq(auditoriums.cinemaId, cinemaId) : undefined))
      .orderBy(asc(showtimes.startsAt))
  }
  async findShowtime(id: string) {
    const [row] = await this.db.select({
      ...summary,
      auditorium: { id: auditoriums.id, name: auditoriums.name, rows: auditoriums.rows, seatsPerRow: auditoriums.seatsPerRow },
      cinema: { id: cinemas.id, name: cinemas.name, city: cinemas.city },
      movie: { title: movies.title, slug: movies.slug, backdropUrl: movies.backdropUrl, trailerYoutubeId: movies.trailerYoutubeId },
    }).from(showtimes).innerJoin(auditoriums, eq(auditoriums.id, showtimes.auditoriumId)).innerJoin(cinemas, eq(cinemas.id, auditoriums.cinemaId))
      .innerJoin(movies, eq(movies.id, showtimes.movieId)).where(eq(showtimes.id, id))
    return row ?? null
  }
  async addShowtimes(planned: PlannedShowtime[]) {
    if (planned.length > 0) await this.db.insert(showtimes).values(planned).onConflictDoNothing()
  }
  async hasShowtimesBetween(from: Date, to: Date) {
    const rows = await this.db.select({ id: showtimes.id }).from(showtimes).where(and(gte(showtimes.startsAt, from), lt(showtimes.startsAt, to))).limit(1)
    return rows.length > 0
  }
}
