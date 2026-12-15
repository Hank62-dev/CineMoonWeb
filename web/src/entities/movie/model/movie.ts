import { z } from 'zod'

export const movieSchema = z.object({
  id: z.string(), slug: z.string(), title: z.string(), originalTitle: z.string(), releaseDate: z.string(), runtimeMinutes: z.number().nullable(), country: z.string().nullable(),
  genres: z.array(z.string()), overview: z.string().nullable(), overviewUrl: z.string().nullable(), backdropUrl: z.string(), trailerYoutubeId: z.string(),
})
export type Movie = z.infer<typeof movieSchema>
export const programmeSchema = z.object({ nowShowing: z.array(movieSchema), comingSoon: z.array(movieSchema) })
