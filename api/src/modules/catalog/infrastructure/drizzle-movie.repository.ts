import { and, asc, desc, eq, getTableColumns, gt, gte, lte, max, sql } from 'drizzle-orm'
import type { Database } from '../../../shared/database/database.js'
import { movies } from '../../../shared/database/schema.js'
import type { MovieRepository } from '../application/ports.js'
import type { Movie } from '../domain/movie.js'

const { syncedAt: _syncedAt, ...columns } = getTableColumns(movies)
void _syncedAt

export class DrizzleMovieRepository implements MovieRepository {
  constructor(private readonly db: Database) {}

  async upsertAll(list: Movie[], syncedAt: Date) {
    // Slugs stay as first saved so shared links keep working when a title is translated later.
    const updated = Object.entries(getTableColumns(movies)).filter(([key]) => key !== 'id' && key !== 'slug')
    await this.db.insert(movies).values(list.map((m) => ({ ...m, syncedAt }))).onConflictDoUpdate({
      target: movies.id,
      set: Object.fromEntries(updated.map(([key, column]) => [key, sql.raw(`excluded."${column.name}"`)])),
    })
  }
  async lastSyncedAt() {
    const [row] = await this.db.select({ at: max(movies.syncedAt) }).from(movies)
    return row?.at ?? null
  }
  listReleasedBetween(from: string, to: string) {
    return this.db.select(columns).from(movies).where(and(gte(movies.releaseDate, from), lte(movies.releaseDate, to))).orderBy(desc(movies.popularity))
  }
  listReleasedAfter(date: string) {
    return this.db.select(columns).from(movies).where(gt(movies.releaseDate, date)).orderBy(asc(movies.releaseDate))
  }
  async findBySlug(slug: string) {
    const [row] = await this.db.select(columns).from(movies).where(eq(movies.slug, slug))
    return row ?? null
  }
}
