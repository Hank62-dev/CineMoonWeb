import { randomInt } from 'node:crypto'
import { Controller, Get, Module, type DynamicModule, type OnApplicationShutdown, Inject } from '@nestjs/common'
import { APP_FILTER, APP_GUARD } from '@nestjs/core'
import { ScheduleModule } from '@nestjs/schedule'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { Maintenance, MaintenanceController } from './maintenance.js'
import { Booking } from './modules/booking/application/booking.js'
import { DrizzleOrderRepository, DrizzleProductRepository } from './modules/booking/infrastructure/drizzle-order.repository.js'
import { BookingController } from './modules/booking/presentation/booking.controller.js'
import type { MovieSource } from './modules/catalog/application/ports.js'
import { Catalog } from './modules/catalog/application/catalog.js'
import { DrizzleMovieRepository } from './modules/catalog/infrastructure/drizzle-movie.repository.js'
import { OpenMovieSource } from './modules/catalog/infrastructure/open-movie-source.js'
import { MoviesController } from './modules/catalog/presentation/movies.controller.js'
import { Accounts } from './modules/identity/application/accounts.js'
import { DrizzleAccountRepository } from './modules/identity/infrastructure/drizzle-account.repository.js'
import { scryptHasher, randomTokens } from './modules/identity/infrastructure/security.js'
import { AccountsController } from './modules/identity/presentation/accounts.controller.js'
import { Theaters } from './modules/theaters/application/theaters.js'
import { DrizzleTheaterRepository } from './modules/theaters/infrastructure/drizzle-theater.repository.js'
import { TheatersController } from './modules/theaters/presentation/theaters.controller.js'
import { CLOCK, type Clock } from './shared/clock.js'
import { ENV, type Env } from './shared/config/env.js'
import { CONNECTION, connect, DATABASE, type Connection, type Database } from './shared/database/database.js'
import { seed } from './shared/database/seed.js'
import { ProblemFilter } from './shared/http/problem.filter.js'

/** No 0/O or 1/I, so a code can be read out at the counter. */
const CODE_LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const createCode = () => Array.from({ length: 8 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join('')

@Controller('health')
class HealthController {
  @Get()
  health() {
    return { status: 'ok' }
  }
}

export interface AppOptions { env: Env; connection?: Connection; clock?: Clock; movieSource?: MovieSource }

@Module({})
export class AppModule implements OnApplicationShutdown {
  constructor(@Inject(CONNECTION) private readonly connection: Connection) {}
  onApplicationShutdown() {
    return this.connection.close()
  }

  static with({ env, connection, clock = () => new Date(), movieSource = new OpenMovieSource() }: AppOptions): DynamicModule {
    return {
      module: AppModule,
      imports: [ScheduleModule.forRoot(), ThrottlerModule.forRoot([{ ttl: 60_000, limit: 240 }])],
      controllers: [HealthController, MoviesController, TheatersController, AccountsController, BookingController, MaintenanceController],
      providers: [
        { provide: ENV, useValue: env },
        { provide: CLOCK, useValue: clock },
        { provide: CONNECTION, useFactory: async () => {
          const opened = connection ?? (await connect(env.DATABASE_URL))
          await seed(opened.db)
          return opened
        } },
        { provide: DATABASE, useFactory: (c: Connection) => c.db, inject: [CONNECTION] },
        { provide: Catalog, useFactory: (db: Database, now: Clock) => new Catalog(new DrizzleMovieRepository(db), movieSource, now), inject: [DATABASE, CLOCK] },
        { provide: Theaters, useFactory: (db: Database, catalog: Catalog, now: Clock) => new Theaters(new DrizzleTheaterRepository(db), catalog, now), inject: [DATABASE, Catalog, CLOCK] },
        { provide: Accounts, useFactory: (db: Database, now: Clock) => new Accounts(new DrizzleAccountRepository(db), scryptHasher, randomTokens, now), inject: [DATABASE, CLOCK] },
        { provide: Booking, useFactory: (db: Database, theaters: Theaters, now: Clock) => new Booking(new DrizzleOrderRepository(db), new DrizzleProductRepository(db), theaters, createCode, now), inject: [DATABASE, Theaters, CLOCK] },
        Maintenance,
        { provide: APP_FILTER, useClass: ProblemFilter },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    }
  }
}
