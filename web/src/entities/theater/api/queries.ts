import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { request } from '@/shared/api/client'
import { cinemaSchema, seatMapSchema, showtimeSchema } from '../model/theater'

const SEATS_REFRESH_MS = 10_000

export const cinemasQuery = queryOptions({ queryKey: ['cinemas'], queryFn: () => request('GET', '/cinemas', z.array(cinemaSchema)), staleTime: Infinity })
export const showtimesQuery = (filter: { movieId: string } | { cinemaId: string }) =>
  queryOptions({ queryKey: ['showtimes', filter], queryFn: () => request('GET', `/showtimes?${new URLSearchParams(filter)}`, z.array(showtimeSchema)) })
export const seatMapQuery = (showtimeId: string) =>
  queryOptions({ queryKey: ['seats', showtimeId], queryFn: () => request('GET', `/showtimes/${showtimeId}/seats`, seatMapSchema), refetchInterval: SEATS_REFRESH_MS, staleTime: 0 })
