export interface Movie {
  /** IMDb id. */
  id: string
  slug: string
  title: string
  originalTitle: string
  /** YYYY-MM-DD */
  releaseDate: string
  runtimeMinutes: number | null
  country: string | null
  genres: string[]
  overview: string | null
  overviewUrl: string | null
  backdropUrl: string
  trailerYoutubeId: string
  popularity: number
}

const DAYS_ON_SCREEN = 75
const DAY_MS = 86_400_000
const VIETNAM_OFFSET_MS = 7 * 3_600_000
const isoDate = (ms: number) => new Date(ms + VIETNAM_OFFSET_MS).toISOString().slice(0, 10)

/** Release dates that count as "now showing" at a given moment, in Vietnam time. */
export const showingWindow = (now: Date) => ({ from: isoDate(now.getTime() - DAYS_ON_SCREEN * DAY_MS), to: isoDate(now.getTime()) })

export function slugify(title: string, id: string): string {
  const base = title.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `${base || 'phim'}-${id.replace(/^tt/, '')}`
}
