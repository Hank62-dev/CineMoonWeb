import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../src/app.module.js'
import { configure, createAdapter } from '../src/bootstrap.js'
import { Maintenance } from '../src/maintenance.js'
import type { Movie } from '../src/modules/catalog/domain/movie.js'
import { loadEnv } from '../src/shared/config/env.js'
import { connect } from '../src/shared/database/database.js'

// A Thursday at 12:00 in Vietnam, so no ticket offer applies in the afternoon.
const THURSDAY_NOON = new Date('2026-12-17T05:00:00Z')
const movie: Movie = {
  id: 'tt0000001', slug: 'phim-thu-0000001', title: 'Phim thử', originalTitle: 'Test film', releaseDate: '2026-12-01', runtimeMinutes: 100, country: 'Việt Nam',
  genres: ['Chính kịch'], overview: null, overviewUrl: null, backdropUrl: 'https://example.com/a.jpg', trailerYoutubeId: 'x', popularity: 1,
}
let app: NestFastifyApplication
let now = THURSDAY_NOON
let people = 0

beforeAll(async () => {
  const env = loadEnv({ NODE_ENV: 'test', CRON_SECRET: 'cron' })
  const connection = await connect(process.env.TEST_DATABASE_URL, 'memory://')
  const options = { env, connection, clock: () => now, movieSource: { fetchMovies: async () => [movie] } }
  app = await NestFactory.create<NestFastifyApplication>(AppModule.with(options), createAdapter(), { logger: ['error'] })
  await configure(app, env.WEB_ORIGIN)
  await app.init()
  await app.getHttpAdapter().getInstance().ready()
  await app.get(Maintenance).run()
})
afterAll(() => app?.close())
beforeEach(() => { now = THURSDAY_NOON })

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'
async function call(method: Method, url: string, { payload, session }: { payload?: object; session?: string } = {}) {
  // A fresh address per call keeps the rate limiter out of the way.
  const response = await app.inject({ method, url: `/api${url}`, payload, remoteAddress: `10.0.${Math.floor(people / 200)}.${(people++ % 200) + 1}`, cookies: session ? { session } : {} })
  return { status: response.statusCode, body: response.body ? response.json() : null, session: response.cookies.find((c) => c.name === 'session')?.value }
}
async function signUp() {
  const email = `person${people}@example.com`
  const { session } = await call('POST', '/account', { payload: { email, name: 'Bạn xem phim', password: 'mat-khau-dai' } })
  return { email, session: session! }
}
const showtimes = async () => (await call('GET', '/showtimes?movieId=tt0000001')).body as { id: string; startsAt: string; cinemaId: string }[]
const afternoon = async (skip = 0) => (await showtimes()).filter((s) => s.startsAt >= '2026-12-17T07' && s.startsAt < '2026-12-17T11').at(skip)!
const hold = (session: string, showtimeId: string, seats: string[]) => call('POST', '/orders', { session, payload: { showtimeId, seats } })

describe('holding seats', () => {
  it('gives a contested seat to exactly one person', async () => {
    const { id } = await afternoon()
    const fans = await Promise.all(Array.from({ length: 6 }, signUp))
    const results = await Promise.all(fans.map((fan) => hold(fan.session, id, ['A1', 'A2'])))
    expect(results.map((r) => r.status).toSorted()).toEqual([201, 409, 409, 409, 409, 409])
    expect(results.find((r) => r.status === 409)!.body).toMatchObject({ code: 'seat-taken', seats: ['A1', 'A2'] })
    expect((await call('GET', `/showtimes/${id}/seats`)).body.taken.toSorted()).toEqual(['A1', 'A2'])
  })
  it('frees seats after ten minutes and refuses late payment', async () => {
    const { id } = await afternoon(1)
    const [first, second] = [await signUp(), await signUp()]
    const { body: order } = await hold(first.session, id, ['A1'])
    now = new Date(THURSDAY_NOON.getTime() + 10 * 60_000 + 1)
    expect((await hold(second.session, id, ['A1'])).status).toBe(201)
    expect((await call('POST', `/orders/${order.id}/payment`, { session: first.session })).status).toBe(404)
  })
  it('keeps paid seats forever', async () => {
    const { id } = await afternoon(2)
    const [first, second] = [await signUp(), await signUp()]
    const { body: order } = await hold(first.session, id, ['A1'])
    expect((await call('POST', `/orders/${order.id}/payment`, { session: first.session })).body.status).toBe('paid')
    now = new Date(THURSDAY_NOON.getTime() + 30 * 60_000)
    expect((await hold(second.session, id, ['A1'])).status).toBe(409)
  })
  it('lets someone change their mind without blocking their own seats', async () => {
    const { id } = await afternoon(3)
    const { session } = await signUp()
    await hold(session, id, ['A1', 'A2'])
    expect((await hold(session, id, ['A2', 'A3'])).status).toBe(201)
    expect((await call('GET', `/showtimes/${id}/seats`)).body.taken.toSorted()).toEqual(['A2', 'A3'])
  })
  it.each([[['Z1']], [['A99']], [['A1', 'A1']]])('rejects seats %j', async (seats) => {
    expect((await hold((await signUp()).session, (await afternoon()).id, seats)).status).toBe(422)
  })
  it('rejects a showtime that has started', async () => {
    const { id, startsAt } = await afternoon()
    now = new Date(startsAt)
    expect((await hold((await signUp()).session, id, ['B1'])).body.code).toBe('showtime-started')
  })
  it('needs an account', async () => expect((await call('POST', '/orders', { payload: { showtimeId: (await afternoon()).id, seats: ['B1'] } })).status).toBe(401))
})

describe('orders', () => {
  it('prices seats and snacks on the server, then rewards the member', async () => {
    const { session } = await signUp()
    const { body: held } = await hold(session, (await afternoon(4)).id, ['A1', 'E5'])
    expect(held).toMatchObject({ status: 'held', discount: 0, showtime: { movie: { title: 'Phim thử' } } })
    const { body: order } = await call('PUT', `/orders/${held.id}/products`, { session, payload: [{ productId: 'combo-gau', quantity: 1 }, { productId: 'fanta', quantity: 2 }] })
    expect(order.total).toBe(held.total + 119_000 + 80_000)
    await call('POST', `/orders/${held.id}/payment`, { session })
    await call('POST', `/orders/${held.id}/payment`, { session }) // pressing twice must not reward twice
    expect((await call('GET', '/account', { session })).body.member).toMatchObject({ tier: 'friend', ticketsBought: 2, points: Math.floor(order.total / 1000) })

    const { body: snacks } = await call('POST', '/orders', { session, payload: { cinemaId: 'hue', products: [{ productId: 'fanta', quantity: 1 }] } })
    expect(snacks).toMatchObject({ discount: 4_000, total: 36_000, showtimeId: null })
  })
  it('hides an order from everyone else', async () => {
    const [owner, other] = [await signUp(), await signUp()]
    const { body: order } = await hold(owner.session, (await afternoon(5)).id, ['A1'])
    expect((await call('GET', `/orders/${order.id}`, { session: other.session })).status).toBe(404)
    expect((await call('POST', `/orders/${order.id}/payment`, { session: other.session })).status).toBe(404)
    await call('DELETE', `/orders/${order.id}`, { session: other.session })
    expect((await call('GET', `/orders/${order.id}`, { session: owner.session })).status).toBe(200)
  })
  it('rejects a made-up product', async () => {
    expect((await call('POST', '/orders', { session: (await signUp()).session, payload: { cinemaId: 'hue', products: [{ productId: 'nope', quantity: 1 }] } })).status).toBe(422)
  })
})

describe('accounts', () => {
  it('signs in, signs out and never returns the password', async () => {
    const { email } = await signUp()
    const signedIn = await call('POST', '/account/session', { payload: { email: email.toUpperCase(), password: 'mat-khau-dai' } })
    expect(signedIn.status).toBe(200)
    expect(JSON.stringify(signedIn.body)).not.toMatch(/password|hash/i)
    await call('DELETE', '/account/session', { session: signedIn.session })
    expect((await call('GET', '/account', { session: signedIn.session })).body.member).toBeNull()
  })
  it('gives the same answer for a wrong password and an unknown email', async () => {
    const { email } = await signUp()
    const [wrong, unknown] = [await call('POST', '/account/session', { payload: { email, password: 'sai' } }), await call('POST', '/account/session', { payload: { email: 'khong@example.com', password: 'sai' } })]
    expect(wrong.body).toEqual(unknown.body)
    expect(wrong.status).toBe(401)
  })
  it('refuses a second account with the same email', async () => {
    const { email } = await signUp()
    expect((await call('POST', '/account', { payload: { email, name: 'B', password: 'mat-khau-dai' } })).status).toBe(409)
  })
})

describe('schedule', () => {
  it('covers seven days and does not grow when planned again', async () => {
    const before = await showtimes()
    expect(new Set(before.map((s) => new Date(Date.parse(s.startsAt) + 7 * 3_600_000).toISOString().slice(0, 10))).size).toBe(7)
    await app.get(Maintenance).run()
    expect((await showtimes()).length).toBe(before.length)
  })
  it('protects the maintenance endpoint', async () => expect((await call('GET', '/maintenance/run')).status).toBe(403))
})
