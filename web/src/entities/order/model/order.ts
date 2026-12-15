import { z } from 'zod'
import { screenedMovieSchema } from '@/shared/api/screened-movie'

export const productSchema = z.object({ id: z.string(), kind: z.enum(['combo', 'drink']), name: z.string(), description: z.string().nullable(), price: z.number(), popcorn: z.number(), cups: z.number(), color: z.string() })
export type Product = z.infer<typeof productSchema>

export const orderSchema = z.object({
  id: z.string(), code: z.string(), status: z.enum(['held', 'paid', 'cancelled']), cinemaName: z.string(), discount: z.number(), total: z.number(), expiresAt: z.string(),
  showtime: z.object({ startsAt: z.string(), format: z.enum(['2D', '3D']), auditoriumName: z.string(), movie: screenedMovieSchema }).nullable(),
  seats: z.array(z.object({ seat: z.string(), price: z.number() })),
  products: z.array(z.object({ productId: z.string(), name: z.string(), quantity: z.number(), unitPrice: z.number() })),
})
export type Order = z.infer<typeof orderSchema>
/** Quantity per product id. */
export type Basket = Record<string, number>
export const toChoices = (basket: Basket) => Object.entries(basket).filter(([, quantity]) => quantity > 0).map(([productId, quantity]) => ({ productId, quantity }))
