import { Controller, Get, Inject } from '@nestjs/common'
import { z } from 'zod'
import { ValidQuery } from '../../../shared/http/validated.js'
import { Theaters } from '../application/theaters.js'

const filter = z.object({ movieId: z.string().max(20).optional(), cinemaId: z.string().max(40).optional() })
  .refine((f) => f.movieId || f.cinemaId, { message: 'movieId or cinemaId is required' })

@Controller()
export class TheatersController {
  constructor(@Inject(Theaters) private readonly theaters: Theaters) {}

  @Get('cinemas')
  cinemas() {
    return this.theaters.cinemas()
  }
  @Get('showtimes')
  showtimes(@ValidQuery(filter) query: z.infer<typeof filter>) {
    return this.theaters.upcoming(query)
  }
}
