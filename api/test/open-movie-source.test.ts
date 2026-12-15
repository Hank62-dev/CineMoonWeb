import { expect, it, vi } from 'vitest'
import { OpenMovieSource } from '../src/modules/catalog/infrastructure/open-movie-source.js'

const trailer = { youtube_video_id: 'abc', thumbnail: 'https://cdn.kinocheck.com/i/a.jpg', language: 'en', categories: ['Trailer'], genres: ['Action'], views: 5, title: 'T', published: '2026-01-01T00:00:00Z', resource: { type: 'movie', id: 1, imdb_id: 'tt0000001' } }

function sources({ busy }: { busy: number }) {
  let refusals = busy
  return vi.fn(async (input: string | URL | Request) => {
    const url = String(input)
    if (url.includes('kinocheck')) return Response.json({ a: trailer })
    if (url.includes('ytimg')) return new Response(null, { headers: { 'content-length': url.includes('maxres2') ? '900' : '100' } })
    if (url.includes('wikidata')) {
      if (refusals-- > 0) return new Response('slow down', { status: 429, headers: { 'retry-after': '7' } })
      return Response.json({ results: { bindings: [{ imdb: { value: 'tt0000001' }, viName: { value: 'Phim Angry Birds 3' }, enName: { value: 'The Angry Birds Movie 3' }, date: { value: '2026-12-01T00:00:00Z' } }] } })
    }
    return Response.json({})
  })
}

it('waits as long as a busy source asks, then carries on', async () => {
  const wait = vi.fn(async () => {})
  const [movie] = await new OpenMovieSource(sources({ busy: 2 }), wait).fetchMovies()
  expect(wait.mock.calls).toEqual([[7000], [7000]])
  expect(movie).toMatchObject({ title: 'Angry Birds 3', releaseDate: '2026-12-01', backdropUrl: 'https://i.ytimg.com/vi/abc/maxres2.jpg' })
})
it('gives up on a source that stays busy', async () => {
  await expect(new OpenMovieSource(sources({ busy: 99 }), async () => {}).fetchMovies()).rejects.toThrow('429')
})
