import 'reflect-metadata'
import cookie from '@fastify/cookie'
import helmet from '@fastify/helmet'
import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule, type AppOptions } from './app.module.js'

export async function createApp(options: AppOptions, { trustProxy = false, quiet = false } = {}) {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule.with(options), new FastifyAdapter({ trustProxy }), quiet ? { logger: ['error'] } : {})
  app.setGlobalPrefix('api')
  app.enableCors({ origin: options.env.WEB_ORIGIN.split(','), credentials: true })
  await app.register(helmet)
  await app.register(cookie)
  return app
}
