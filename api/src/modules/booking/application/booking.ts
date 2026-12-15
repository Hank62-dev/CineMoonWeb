import type { Clock } from '../../../shared/clock.js'
import { DomainError } from '../../../shared/domain-error.js'
import { pointsFor, tierOf, type Member, type Tier } from '../../identity/domain/member.js'
import { hasSeat, rowLabel, type ScreenFormat } from '../../theaters/domain/auditorium.js'
import type { ScreenedMovie, ShowtimeDetails } from '../../theaters/application/theaters.js'
import { isPremiumRow, seatPrices, totals } from '../domain/pricing.js'

export type OrderStatus = 'held' | 'paid' | 'cancelled'
export interface Product { id: string; kind: 'combo' | 'drink'; name: string; description: string | null; price: number; popcorn: number; cups: number; color: string }
export interface SeatLine { seat: string; price: number }
export interface ProductLine { productId: string; quantity: number; unitPrice: number }
export interface OrderShowtime { startsAt: Date; format: ScreenFormat; auditoriumName: string; movie: ScreenedMovie }
export interface Order {
  id: string; code: string; userId: string; cinemaId: string; showtimeId: string | null; status: OrderStatus
  discount: number; total: number; expiresAt: Date; createdAt: Date; paidAt: Date | null
  seats: SeatLine[]; products: (ProductLine & { name: string })[]
  cinemaName: string; showtime: OrderShowtime | null
}
export type NewOrder = Omit<Order, 'id' | 'products' | 'paidAt' | 'status' | 'cinemaName' | 'showtime'> & { products: ProductLine[] }

export interface OrderRepository {
  takenSeats(showtimeId: string, now: Date): Promise<string[]>
  /** Saves the order and its seats together, replacing any hold this person still has. Returns null when a seat is already taken. */
  hold(order: NewOrder, now: Date): Promise<string | null>
  find(id: string, userId: string): Promise<Order | null>
  listPaid(userId: string): Promise<Order[]>
  /** Both return false when the hold is no longer open. */
  replaceProducts(id: string, products: ProductLine[], amounts: { discount: number; total: number }, now: Date): Promise<boolean>
  pay(id: string, userId: string, earned: { points: number; tickets: number }, total: number, now: Date): Promise<boolean>
  cancel(id: string, userId: string): Promise<void>
}
export interface ProductRepository { list(): Promise<Product[]> }
export interface Showtimes { showtime(id: string): Promise<ShowtimeDetails | null> }
export type ProductChoice = { productId: string; quantity: number }

export const HOLD_MINUTES = 10

export class Booking {
  constructor(
    private readonly orders: OrderRepository,
    private readonly products: ProductRepository,
    private readonly showtimes: Showtimes,
    private readonly createCode: () => string,
    private readonly now: Clock,
  ) {}

  menu(): Promise<Product[]> {
    return this.products.list()
  }

  async seatMap(showtimeId: string, tier: Tier) {
    const showtime = await this.requireShowtime(showtimeId)
    const { rows } = showtime.auditorium
    const premiumRows = Array.from({ length: rows }, (_, i) => i).filter((i) => isPremiumRow(i, rows)).map(rowLabel)
    return { showtime, premiumRows, taken: await this.orders.takenSeats(showtimeId, this.now()), prices: seatPrices({ ...showtime, tier }) }
  }

  /** Reserves seats for ten minutes while the person adds snacks and pays. */
  async holdSeats(member: Member, showtimeId: string, seats: string[]): Promise<Order> {
    const showtime = await this.requireShowtime(showtimeId)
    if (showtime.startsAt <= this.now()) throw new DomainError('showtime-started', 'Suất chiếu này đã bắt đầu. Hãy chọn suất khác.')
    if (seats.length === 0 || new Set(seats).size !== seats.length || !seats.every((seat) => hasSeat(showtime.auditorium, seat))) {
      throw new DomainError('invalid-seats', 'Ghế đã chọn không có trong phòng này. Hãy chọn lại.')
    }
    const prices = seatPrices({ ...showtime, tier: tierOf(member) })
    const lines = seats.toSorted().map((seat) => ({
      seat, price: isPremiumRow(seat.charCodeAt(0) - 65, showtime.auditorium.rows) ? prices.premium : prices.standard,
    }))
    return this.open(member, { cinemaId: showtime.cinemaId, showtimeId, seats: lines, products: [] })
  }

  /** An order with snacks only, collected at the counter. */
  async orderSnacks(member: Member, cinemaId: string, choices: ProductChoice[]): Promise<Order> {
    const products = await this.price(choices)
    if (products.length === 0) throw new DomainError('empty-order', 'Hãy chọn ít nhất một món.')
    return this.open(member, { cinemaId, showtimeId: null, seats: [], products })
  }

  async setSnacks(member: Member, orderId: string, choices: ProductChoice[]): Promise<Order> {
    const order = await this.requireOpen(member, orderId)
    const products = await this.price(choices)
    if (products.length === 0 && order.seats.length === 0) throw new DomainError('empty-order', 'Hãy chọn ít nhất một món.')
    const amounts = totals({ seats: order.seats.map((s) => s.price), products, tier: tierOf(member) })
    if (!(await this.orders.replaceProducts(orderId, products, amounts, this.now()))) throw expired()
    return this.get(member, orderId)
  }

  /** There is no real payment provider: confirming marks the order as paid and gives the points. */
  async pay(member: Member, orderId: string): Promise<Order> {
    const order = await this.get(member, orderId)
    if (order.status === 'paid') return order
    if (order.status !== 'held') throw new DomainError('order-closed', 'Đơn này đã hủy. Hãy đặt lại.')
    const earned = { points: pointsFor(order.total), tickets: order.seats.length }
    if (!(await this.orders.pay(orderId, member.id, earned, order.total, this.now()))) {
      const latest = await this.orders.find(orderId, member.id)
      if (latest?.status === 'paid') return latest
      throw expired()
    }
    return this.get(member, orderId)
  }

  cancel(member: Member, orderId: string): Promise<void> {
    return this.orders.cancel(orderId, member.id)
  }
  history(member: Member): Promise<Order[]> {
    return this.orders.listPaid(member.id)
  }
  async get(member: Member, orderId: string): Promise<Order> {
    const order = await this.orders.find(orderId, member.id)
    if (!order) throw new DomainError('not-found', 'Không tìm thấy đơn này.')
    return order
  }

  private async open(member: Member, content: Pick<NewOrder, 'cinemaId' | 'showtimeId' | 'seats' | 'products'>): Promise<Order> {
    const now = this.now()
    const amounts = totals({ seats: content.seats.map((s) => s.price), products: content.products, tier: tierOf(member) })
    const id = await this.orders.hold({ ...content, ...amounts, code: this.createCode(), userId: member.id, createdAt: now, expiresAt: new Date(now.getTime() + HOLD_MINUTES * 60_000) }, now)
    if (!id) {
      const taken = new Set(await this.orders.takenSeats(content.showtimeId!, now))
      throw new DomainError('seat-taken', 'Có người vừa giữ ghế bạn chọn. Hãy chọn ghế khác.', { seats: content.seats.map((s) => s.seat).filter((seat) => taken.has(seat)) })
    }
    return this.get(member, id)
  }

  private async price(choices: ProductChoice[]): Promise<ProductLine[]> {
    const menu = new Map((await this.products.list()).map((p) => [p.id, p]))
    const quantities = new Map<string, number>()
    for (const { productId, quantity } of choices) quantities.set(productId, (quantities.get(productId) ?? 0) + quantity)
    return [...quantities].filter(([, quantity]) => quantity > 0).map(([productId, quantity]) => {
      const product = menu.get(productId)
      if (!product) throw new DomainError('unknown-product', 'Có món không còn bán. Hãy tải lại trang.')
      return { productId, quantity, unitPrice: product.price }
    })
  }
  private async requireOpen(member: Member, orderId: string) {
    const order = await this.get(member, orderId)
    if (order.status !== 'held') throw new DomainError('order-closed', 'Đơn này đã đóng nên không sửa được.')
    if (order.expiresAt <= this.now()) throw expired()
    return order
  }
  private async requireShowtime(id: string) {
    const showtime = await this.showtimes.showtime(id)
    if (!showtime) throw new DomainError('not-found', 'Không tìm thấy suất chiếu này.')
    return showtime
  }
}

const expired = () => new DomainError('order-expired', 'Đã hết 10 phút giữ ghế. Hãy chọn ghế lại.')
