import 'server-only'
import { cache } from 'react'
import { ApiError } from '@/shared/api/problem'
import { read } from '@/shared/api/server'
import { movieSchema, programmeSchema, type Movie } from '../model/movie'

export const getProgramme = cache(() => read('/movies', programmeSchema))
export const getMovie = cache(async (slug: string): Promise<Movie | null> => {
  try {
    return await read(`/movies/${encodeURIComponent(slug)}`, movieSchema)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
})
