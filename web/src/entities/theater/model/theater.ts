import { z } from 'zod'
import { screenedMovieSchema } from '@/shared/api/screened-movie'

export const cinemaSchema = z.object({ id: z.string(), name: z.string(), city: z.string() })
export type Cinema = z.infer<typeof cinemaSchema>

const format = z.enum(['2D', '3D'])
export const showtimeSchema = z.object({ id: z.string(), movieId: z.string(), cinemaId: z.string(), auditoriumName: z.string(), startsAt: z.string(), format })
export type Showtime = z.infer<typeof showtimeSchema>

export const seatMapSchema = z.object({
  showtime: showtimeSchema.extend({ cinema: cinemaSchema, movie: screenedMovieSchema.extend({ trailerYoutubeId: z.string() }), auditorium: z.object({ rows: z.number(), seatsPerRow: z.number() }) }),
  premiumRows: z.array(z.string()),
  taken: z.array(z.string()),
  prices: z.object({ offer: z.enum(['monday', 'happy-hour', 'member-day']).nullable(), standard: z.number(), premium: z.number() }),
})
export type SeatMap = z.infer<typeof seatMapSchema>
