import { setTimeout as sleep } from 'node:timers/promises'
import { z } from 'zod'
import type { MovieSource } from '../application/ports.js'
import { slugify, type Movie } from '../domain/movie.js'

const KINOCHECK = 'https://api.kinocheck.com/trailers'
const WIKIDATA = 'https://query.wikidata.org/sparql'
const USER_AGENT = 'CineMoon/1.0'
const TIMEOUT_MS = 40_000
/** Eight calls per sync against a free allowance of 1000 a day. */
const PAGES = [1, 2, 3, 4]
const PAGE_SIZE = 50
const WIKIPEDIA_BATCH = 20
const WIKIDATA_BATCH = 60
const STILLS_BATCH = 10
const ATTEMPTS = 4
const LONGEST_WAIT_MS = 60_000

const GENRES: Record<string, string> = {
  Abenteuer: 'Phiêu lưu', Action: 'Hành động', Animation: 'Hoạt hình', Biografie: 'Tiểu sử', Dokumentarfilm: 'Tài liệu', Drama: 'Chính kịch',
  Familie: 'Gia đình', Fantasy: 'Kỳ ảo', Historie: 'Lịch sử', Horror: 'Kinh dị', Komödie: 'Hài', Kriegsfilm: 'Chiến tranh', Krimi: 'Hình sự',
  Liebesfilm: 'Tình cảm', Musik: 'Âm nhạc', Mystery: 'Bí ẩn', 'Science Fiction': 'Khoa học viễn tưởng', Superhero: 'Siêu anh hùng', Thriller: 'Giật gân', Western: 'Viễn Tây',
}

const trailerSchema = z.object({
  youtube_video_id: z.string(), thumbnail: z.url(), views: z.number().nullish(), genres: z.array(z.string()).nullish(),
  resource: z.object({ type: z.literal('movie'), imdb_id: z.string().regex(/^tt\d+$/) }),
})
type Trailer = z.infer<typeof trailerSchema>

const value = z.object({ value: z.string() }).optional()
const factsSchema = z.object({
  results: z.object({ bindings: z.array(z.object({
    imdb: z.object({ value: z.string() }), viName: value, enName: value, date: value, runtime: value, country: value, viArticle: value, enArticle: value,
  })) }),
})
const extractsSchema = z.object({
  query: z.object({
    normalized: z.array(z.object({ from: z.string(), to: z.string() })).default([]),
    pages: z.record(z.string(), z.object({ title: z.string(), extract: z.string().optional() })),
  }).optional(),
})

/** Trailers and stills from KinoCheck, facts from Wikidata, summaries from Wikipedia. None of them needs a key. */
export class OpenMovieSource implements MovieSource {
  constructor(private readonly fetcher: typeof fetch = fetch, private readonly wait: (ms: number) => Promise<void> = (ms) => sleep(ms)) {}

  async fetchMovies(): Promise<Movie[]> {
    const trailers = await this.trailers()
    if (trailers.size === 0) return []
    const facts = await this.facts([...trailers.keys()])
    const overviews = await this.overviews(facts.flatMap((f) => f.viArticle?.value ?? f.enArticle?.value ?? []))

    const stills = new Map<string, string>()
    for (let i = 0; i < facts.length; i += STILLS_BATCH) {
      await Promise.all(facts.slice(i, i + STILLS_BATCH).map(async ({ imdb }) => stills.set(imdb.value, await this.still(trailers.get(imdb.value)!))))
    }

    return facts.flatMap((f): Movie[] => {
      const trailer = trailers.get(f.imdb.value)
      // Some Vietnamese labels start with "Phim" only to tell the film from a game or a book.
      const title = f.viName?.value.replace(/^Phim (?=\p{Lu})/u, '') ?? f.enName?.value
      if (!trailer || !title || !f.date) return []
      const article = f.viArticle?.value ?? f.enArticle?.value ?? null
      return [{
        id: f.imdb.value, slug: slugify(title, f.imdb.value), title, originalTitle: f.enName?.value ?? title,
        releaseDate: f.date.value.slice(0, 10), runtimeMinutes: f.runtime ? Math.round(Number(f.runtime.value)) || null : null,
        country: f.country?.value || null, genres: [...new Set((trailer.genres ?? []).flatMap((g) => GENRES[g] ?? []))],
        overview: (article && overviews.get(article)) || null, overviewUrl: article,
        backdropUrl: stills.get(f.imdb.value)!, trailerYoutubeId: trailer.youtube_video_id, popularity: trailer.views ?? 0,
      }]
    })
  }

  /**
   * A frame from the trailer, because KinoCheck's own pictures have "4K TRAILER" written on them.
   * YouTube offers three. The largest file has the most detail, which skips fades and title cards.
   */
  private async still({ youtube_video_id: id, thumbnail }: Trailer): Promise<string> {
    const frames = await Promise.all([1, 2, 3].map(async (n) => {
      const url = `https://i.ytimg.com/vi/${id}/maxres${n}.jpg`
      const response = await this.fetcher(url, { method: 'HEAD', signal: AbortSignal.timeout(TIMEOUT_MS) }).catch(() => null)
      return { url, size: response?.ok ? Number(response.headers.get('content-length')) : 0 }
    }))
    const best = frames.reduce((a, b) => (b.size > a.size ? b : a))
    return best.size > 0 ? best.url : thumbnail
  }

  private async trailers(): Promise<Map<string, Trailer>> {
    const found = new Map<string, Trailer>()
    for (const list of ['trending', 'latest']) {
      for (const page of PAGES) {
        const body = z.record(z.string(), z.unknown()).parse(await this.json(`${KINOCHECK}/${list}?${new URLSearchParams({ language: 'en', limit: String(PAGE_SIZE), page: String(page) })}`))
        for (const item of Object.values(body)) {
          const trailer = trailerSchema.safeParse(item)
          if (trailer.success && !found.has(trailer.data.resource.imdb_id)) found.set(trailer.data.resource.imdb_id, trailer.data)
        }
      }
    }
    return found
  }

  private async facts(ids: string[]) {
    const found = []
    for (let i = 0; i < ids.length; i += WIKIDATA_BATCH) found.push(...(await this.factsOf(ids.slice(i, i + WIKIDATA_BATCH))))
    return found
  }
  private async factsOf(ids: string[]) {
    const query = `SELECT ?imdb (SAMPLE(?vi) AS ?viName) (SAMPLE(?en) AS ?enName) (MIN(?d) AS ?date) (MAX(?r) AS ?runtime) (GROUP_CONCAT(DISTINCT ?c; separator=", ") AS ?country) (SAMPLE(?va) AS ?viArticle) (SAMPLE(?ea) AS ?enArticle) WHERE {
      VALUES ?imdb { ${ids.map((id) => `"${id}"`).join(' ')} } ?f wdt:P345 ?imdb .
      OPTIONAL { ?f rdfs:label ?vi FILTER(lang(?vi) = "vi") } OPTIONAL { ?f rdfs:label ?en FILTER(lang(?en) IN ("en", "mul")) }
      OPTIONAL { ?f wdt:P577 ?d } OPTIONAL { ?f wdt:P2047 ?r } OPTIONAL { ?f wdt:P495/rdfs:label ?c FILTER(lang(?c) = "vi") }
      OPTIONAL { ?va schema:about ?f ; schema:isPartOf <https://vi.wikipedia.org/> } OPTIONAL { ?ea schema:about ?f ; schema:isPartOf <https://en.wikipedia.org/> }
    } GROUP BY ?imdb`
    const body = await this.json(WIKIDATA, { method: 'POST', body: new URLSearchParams({ query }), headers: { accept: 'application/sparql-results+json' } })
    return factsSchema.parse(body).results.bindings
  }

  private async overviews(articles: string[]): Promise<Map<string, string>> {
    const found = new Map<string, string>()
    const byHost = Map.groupBy(articles, (url) => new URL(url).host)
    for (const [host, urls] of byHost) {
      const byTitle = new Map(urls.map((url) => [decodeURIComponent(new URL(url).pathname.replace('/wiki/', '')), url]))
      const titles = [...byTitle.keys()]
      for (let i = 0; i < titles.length; i += WIKIPEDIA_BATCH) {
        const params = new URLSearchParams({ action: 'query', format: 'json', prop: 'extracts', exintro: '1', explaintext: '1', exsentences: '3', exlimit: String(WIKIPEDIA_BATCH), titles: titles.slice(i, i + WIKIPEDIA_BATCH).join('|') })
        const { query } = extractsSchema.parse(await this.json(`https://${host}/w/api.php?${params}`))
        const asked = new Map(query?.normalized.map((n) => [n.to, n.from]))
        for (const page of Object.values(query?.pages ?? {})) {
          const url = byTitle.get(asked.get(page.title) ?? page.title)
          if (url && page.extract?.trim()) found.set(url, page.extract.trim())
        }
      }
    }
    return found
  }

  /** The sources are free and shared, so a busy answer means waiting as long as they ask. */
  private async json(url: string, init: RequestInit = {}): Promise<unknown> {
    for (let attempt = 1; ; attempt++) {
      const response = await this.fetcher(url, { ...init, headers: { 'user-agent': USER_AGENT, ...init.headers }, signal: AbortSignal.timeout(TIMEOUT_MS) })
      if (response.ok) return response.json()
      const busy = response.status === 429 || response.status >= 500
      if (!busy || attempt === ATTEMPTS) throw new Error(`${new URL(url).host} answered ${response.status}`)
      const asked = Number(response.headers.get('retry-after')) * 1000
      await this.wait(Math.min(asked || attempt * 2_000, LONGEST_WAIT_MS))
    }
  }
}
