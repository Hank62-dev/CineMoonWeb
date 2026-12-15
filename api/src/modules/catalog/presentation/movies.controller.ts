import { Controller, Get, Header, Inject, Param } from '@nestjs/common'
import { DomainError } from '../../../shared/domain-error.js'
import { Catalog } from '../application/catalog.js'

@Controller('movies')
export class MoviesController {
  constructor(@Inject(Catalog) private readonly catalog: Catalog) {}

  @Get()
  @Header('cache-control', 'public, max-age=300')
  async list() {
    const [nowShowing, comingSoon] = await Promise.all([this.catalog.nowShowing(), this.catalog.comingSoon()])
    return { nowShowing, comingSoon }
  }
  @Get(':slug')
  async find(@Param('slug') slug: string) {
    const movie = await this.catalog.find(slug)
    if (!movie) throw new DomainError('not-found', 'Không tìm thấy phim này.')
    return movie
  }
}
