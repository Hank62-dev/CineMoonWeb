import { z } from 'zod'

/** The short form of a film that showtimes and orders carry. */
export const screenedMovieSchema = z.object({ title: z.string(), slug: z.string(), backdropUrl: z.string() })
