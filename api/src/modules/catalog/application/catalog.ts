import type { Clock } from '../../../shared/clock.js'
import { showingWindow, type Movie } from '../domain/movie.js'
import type { MovieRepository, MovieSource } from './ports.js'

const STALE_AFTER_MS = 12 * 3_600_000

export class Catalog {
  constructor(private readonly movies: MovieRepository, private readonly source: MovieSource, private readonly now: Clock) {}

  nowShowing(): Promise<Movie[]> {
    const { from, to } = showingWindow(this.now())
    return this.movies.listReleasedBetween(from, to)
  }
  comingSoon(): Promise<Movie[]> {
    return this.movies.listReleasedAfter(showingWindow(this.now()).to)
  }
  find(slug: string): Promise<Movie | null> {
    return this.movies.findBySlug(slug)
  }

  /** Copies films from the outside source, at most twice a day. Returns how many were saved. */
  async sync(): Promise<number> {
    const last = await this.movies.lastSyncedAt()
    if (last && this.now().getTime() - last.getTime() < STALE_AFTER_MS) return 0
    const movies = await this.source.fetchMovies()
    if (movies.length > 0) await this.movies.upsertAll(movies, this.now())
    return movies.length
  }
}
