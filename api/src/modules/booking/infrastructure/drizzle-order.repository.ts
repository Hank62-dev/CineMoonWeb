import { and, asc, desc, eq, gt, inArray, lte, or, sql } from 'drizzle-orm'
import { isUniqueViolation, type Database } from '../../../shared/database/database.js'
import { auditoriums, cinemas, movies, orderProducts, orders, orderSeats, products, showtimes, users } from '../../../shared/database/schema.js'
import type { NewOrder, Order, OrderRepository, ProductLine, ProductRepository } from '../application/booking.js'

const stillOpen = (id: string, now: Date) => and(eq(orders.id, id), eq(orders.status, 'held'), gt(orders.expiresAt, now))

export class DrizzleOrderRepository implements OrderRepository {
  constructor(private readonly db: Database) {}

  async takenSeats(showtimeId: string, now: Date) {
    const rows = await this.db.select({ seat: orderSeats.seat }).from(orderSeats).innerJoin(orders, eq(orders.id, orderSeats.orderId))
      .where(and(eq(orderSeats.showtimeId, showtimeId), or(eq(orders.status, 'paid'), and(eq(orders.status, 'held'), gt(orders.expiresAt, now)))))
    return rows.map((r) => r.seat)
  }

  async hold({ seats, products: lines, ...order }: NewOrder, now: Date) {
    try {
      return await this.db.transaction(async (tx) => {
        // Deleting a hold frees its seats. Paid orders never match.
        const abandoned = [eq(orders.userId, order.userId), ...(order.showtimeId ? [and(eq(orders.showtimeId, order.showtimeId), lte(orders.expiresAt, now))] : [])]
        await tx.delete(orders).where(and(eq(orders.status, 'held'), or(...abandoned)))
        const [created] = await tx.insert(orders).values({ ...order, status: 'held' }).returning({ id: orders.id })
        const orderId = created!.id
        if (order.showtimeId && seats.length > 0) await tx.insert(orderSeats).values(seats.map((s) => ({ ...s, orderId, showtimeId: order.showtimeId! })))
        if (lines.length > 0) await tx.insert(orderProducts).values(lines.map((l) => ({ ...l, orderId })))
        return orderId
      })
    } catch (error) {
      if (isUniqueViolation(error)) return null
      throw error
    }
  }

  async find(id: string, userId: string) {
    const [order] = await this.load(await this.db.select().from(orders).where(and(eq(orders.id, id), eq(orders.userId, userId))))
    return order ?? null
  }
  async listPaid(userId: string) {
    return this.load(await this.db.select().from(orders).where(and(eq(orders.userId, userId), eq(orders.status, 'paid'))).orderBy(desc(orders.createdAt)))
  }

  replaceProducts(id: string, lines: ProductLine[], amounts: { discount: number; total: number }, now: Date) {
    return this.db.transaction(async (tx) => {
      const updated = await tx.update(orders).set(amounts).where(stillOpen(id, now)).returning({ id: orders.id })
      if (updated.length === 0) return false
      await tx.delete(orderProducts).where(eq(orderProducts.orderId, id))
      if (lines.length > 0) await tx.insert(orderProducts).values(lines.map((l) => ({ ...l, orderId: id })))
      return true
    })
  }

  pay(id: string, userId: string, earned: { points: number; tickets: number }, total: number, now: Date) {
    return this.db.transaction(async (tx) => {
      // The total is part of the condition, so nobody pays an amount other than the one they saw.
      const updated = await tx.update(orders).set({ status: 'paid', paidAt: now }).where(and(stillOpen(id, now), eq(orders.userId, userId), eq(orders.total, total))).returning({ id: orders.id })
      if (updated.length === 0) return false
      await tx.update(users).set({ points: sql`${users.points} + ${earned.points}`, ticketsBought: sql`${users.ticketsBought} + ${earned.tickets}` }).where(eq(users.id, userId))
      return true
    })
  }

  async cancel(id: string, userId: string) {
    await this.db.delete(orders).where(and(eq(orders.id, id), eq(orders.userId, userId), eq(orders.status, 'held')))
  }

  private async load(rows: (typeof orders.$inferSelect)[]): Promise<Order[]> {
    if (rows.length === 0) return []
    const ids = rows.map((r) => r.id)
    const [seats, lines, places, screenings] = await Promise.all([
      this.db.select().from(orderSeats).where(inArray(orderSeats.orderId, ids)).orderBy(asc(orderSeats.seat)),
      this.db.select({ orderId: orderProducts.orderId, productId: orderProducts.productId, quantity: orderProducts.quantity, unitPrice: orderProducts.unitPrice, name: products.name })
        .from(orderProducts).innerJoin(products, eq(products.id, orderProducts.productId)).where(inArray(orderProducts.orderId, ids)).orderBy(asc(products.position)),
      this.db.select({ id: cinemas.id, name: cinemas.name }).from(cinemas).where(inArray(cinemas.id, rows.map((r) => r.cinemaId))),
      this.db.select({ id: showtimes.id, startsAt: showtimes.startsAt, format: showtimes.format, auditoriumName: auditoriums.name, movie: { title: movies.title, slug: movies.slug, backdropUrl: movies.backdropUrl } })
        .from(showtimes).innerJoin(auditoriums, eq(auditoriums.id, showtimes.auditoriumId)).innerJoin(movies, eq(movies.id, showtimes.movieId))
        .where(inArray(showtimes.id, rows.flatMap((r) => r.showtimeId ?? []))),
    ])
    return rows.map((row) => ({
      ...row,
      cinemaName: places.find((c) => c.id === row.cinemaId)!.name,
      showtime: screenings.find((s) => s.id === row.showtimeId) ?? null,
      seats: seats.filter((s) => s.orderId === row.id).map(({ seat, price }) => ({ seat, price })),
      products: lines.filter((l) => l.orderId === row.id).map(({ orderId: _orderId, ...line }) => (void _orderId, line)),
    }))
  }
}

export class DrizzleProductRepository implements ProductRepository {
  constructor(private readonly db: Database) {}
  list() {
    return this.db.select({ id: products.id, kind: products.kind, name: products.name, description: products.description, price: products.price, popcorn: products.popcorn, cups: products.cups, color: products.color }).from(products).orderBy(asc(products.position))
  }
}
