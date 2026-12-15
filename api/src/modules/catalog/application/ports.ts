import type { Movie } from '../domain/movie.js'

export interface MovieSource { fetchMovies(): Promise<Movie[]> }

export interface MovieRepository {
  upsertAll(movies: Movie[], syncedAt: Date): Promise<void>
  lastSyncedAt(): Promise<Date | null>
  listReleasedBetween(from: string, to: string): Promise<Movie[]>
  listReleasedAfter(date: string): Promise<Movie[]>
  findBySlug(slug: string): Promise<Movie | null>
}
