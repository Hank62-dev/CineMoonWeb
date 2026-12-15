import { Controller, ForbiddenException, Get, Headers, Inject, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import { createHash, timingSafeEqual } from 'node:crypto'
import { Catalog } from './modules/catalog/application/catalog.js'
import { Theaters } from './modules/theaters/application/theaters.js'
import { ENV, type Env } from './shared/config/env.js'

const digest = (value: string) => createHash('sha256').update(value).digest()

const RETRY_MS = 5 * 60_000

/** Keeps films fresh and the next week scheduled. */
@Injectable()
export class Maintenance implements OnApplicationBootstrap {
  private readonly logger = new Logger(Maintenance.name)
  private running: Promise<void> | undefined
  private retry: NodeJS.Timeout | undefined
  constructor(@Inject(Catalog) private readonly catalog: Catalog, @Inject(Theaters) private readonly theaters: Theaters, @Inject(ENV) private readonly env: Env) {}

  onApplicationBootstrap() {
    // On Vercel the platform's own cron calls the endpoint below instead.
    if (this.env.NODE_ENV !== 'test' && !process.env.VERCEL) void this.run()
  }

  @Cron(CronExpression.EVERY_6_HOURS)
  run(): Promise<void> {
    return (this.running ??= this.refresh().finally(() => (this.running = undefined)))
  }

  private async refresh() {
    clearTimeout(this.retry)
    try {
      const saved = await this.catalog.sync()
      if (saved > 0) this.logger.log(`Saved ${saved} films`)
    } catch (error) {
      this.logger.error('Could not refresh films, keeping the saved ones', error instanceof Error ? error.stack : error)
      if (!process.env.VERCEL) this.retry = setTimeout(() => void this.run(), RETRY_MS).unref()
    }
    await this.theaters.planAhead().catch((error: unknown) => this.logger.error('Could not plan showtimes', error instanceof Error ? error.stack : error))
  }
}

@Controller('maintenance')
export class MaintenanceController {
  constructor(@Inject(Maintenance) private readonly maintenance: Maintenance, @Inject(ENV) private readonly env: Env) {}

  @Get('run')
  async run(@Headers('authorization') authorization = '') {
    const secret = this.env.CRON_SECRET
    if (!secret || !timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`))) throw new ForbiddenException()
    await this.maintenance.run()
    return { status: 'ok' }
  }
}
