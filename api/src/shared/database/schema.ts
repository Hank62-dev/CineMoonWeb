import { sql } from 'drizzle-orm'
import { check, date, index, integer, pgEnum, pgTable, primaryKey, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'

const instant = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' })

export const screenFormat = pgEnum('screen_format', ['2D', '3D'])
export const orderStatus = pgEnum('order_status', ['held', 'paid', 'cancelled'])
export const productKind = pgEnum('product_kind', ['combo', 'drink'])

export const movies = pgTable('movies', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  originalTitle: text('original_title').notNull(),
  releaseDate: date('release_date', { mode: 'string' }).notNull(),
  runtimeMinutes: integer('runtime_minutes'),
  country: text('country'),
  genres: text('genres').array().notNull(),
  overview: text('overview'),
  overviewUrl: text('overview_url'),
  backdropUrl: text('backdrop_url').notNull(),
  trailerYoutubeId: text('trailer_youtube_id').notNull(),
  popularity: integer('popularity').notNull(),
  syncedAt: instant('synced_at').notNull(),
}, (t) => [index('movies_release_date_idx').on(t.releaseDate)])

export const cinemas = pgTable('cinemas', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  city: text('city').notNull(),
  position: integer('position').notNull(),
})

export const auditoriums = pgTable('auditoriums', {
  id: text('id').primaryKey(),
  cinemaId: text('cinema_id').notNull().references(() => cinemas.id),
  name: text('name').notNull(),
  rows: integer('rows').notNull(),
  seatsPerRow: integer('seats_per_row').notNull(),
})

export const showtimes = pgTable('showtimes', {
  id: uuid('id').primaryKey().defaultRandom(),
  movieId: text('movie_id').notNull().references(() => movies.id),
  auditoriumId: text('auditorium_id').notNull().references(() => auditoriums.id),
  startsAt: instant('starts_at').notNull(),
  format: screenFormat('format').notNull(),
}, (t) => [
  unique('showtimes_auditorium_start_key').on(t.auditoriumId, t.startsAt),
  index('showtimes_movie_start_idx').on(t.movieId, t.startsAt),
])

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  kind: productKind('kind').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  price: integer('price').notNull(),
  /** What the illustration shows. */
  popcorn: integer('popcorn').notNull(),
  cups: integer('cups').notNull(),
  color: text('color').notNull(),
  position: integer('position').notNull(),
})

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  points: integer('points').notNull().default(0),
  ticketsBought: integer('tickets_bought').notNull().default(0),
  createdAt: instant('created_at').notNull().defaultNow(),
})

export const sessions = pgTable('sessions', {
  tokenHash: text('token_hash').primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: instant('expires_at').notNull(),
}, (t) => [index('sessions_user_idx').on(t.userId)])

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull().unique(),
  userId: uuid('user_id').notNull().references(() => users.id),
  cinemaId: text('cinema_id').notNull().references(() => cinemas.id),
  showtimeId: uuid('showtime_id').references(() => showtimes.id),
  status: orderStatus('status').notNull(),
  /** Whole đồng. */
  discount: integer('discount').notNull(),
  total: integer('total').notNull(),
  expiresAt: instant('expires_at').notNull(),
  createdAt: instant('created_at').notNull(),
  paidAt: instant('paid_at'),
}, (t) => [index('orders_user_created_idx').on(t.userId, t.createdAt), check('orders_total_check', sql`${t.total} >= 0`)])

export const orderSeats = pgTable('order_seats', {
  showtimeId: uuid('showtime_id').notNull().references(() => showtimes.id),
  seat: text('seat').notNull(),
  orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  price: integer('price').notNull(),
}, (t) => [
  // One row per seat per showtime: the database itself refuses a double booking.
  primaryKey({ columns: [t.showtimeId, t.seat] }),
  index('order_seats_order_idx').on(t.orderId),
])

export const orderProducts = pgTable('order_products', {
  orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('product_id').notNull().references(() => products.id),
  quantity: integer('quantity').notNull(),
  unitPrice: integer('unit_price').notNull(),
}, (t) => [primaryKey({ columns: [t.orderId, t.productId] }), check('order_products_quantity_check', sql`${t.quantity} > 0`)])
