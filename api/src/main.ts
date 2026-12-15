import type { IncomingMessage, ServerResponse } from 'node:http'
import { NestFactory } from '@nestjs/core'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module.js'
import { configure, createAdapter } from './bootstrap.js'
import { loadEnv } from './shared/config/env.js'

const env = loadEnv()
const app = await NestFactory.create<NestFastifyApplication>(AppModule.with({ env }), createAdapter())
await configure(app, env.WEB_ORIGIN)

if (process.env.VERCEL) {
  await app.init()
  await app.getHttpAdapter().getInstance().ready()
} else {
  app.enableShutdownHooks()
  await app.listen(env.PORT, '0.0.0.0')
}

/** Vercel hands requests to this function, so nothing listens on a port there. */
export default function handle(request: IncomingMessage, response: ServerResponse): void {
  app.getHttpAdapter().getInstance().routing(request, response)
}
