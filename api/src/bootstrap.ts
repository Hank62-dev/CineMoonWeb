import 'reflect-metadata'
import cookie from '@fastify/cookie'
import helmet from '@fastify/helmet'
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify'

/** The web app or Vercel always sits in front, so the forwarded address is the caller's. */
export const createAdapter = () => new FastifyAdapter({ trustProxy: true })

export async function configure(app: NestFastifyApplication, webOrigin: string): Promise<void> {
  app.setGlobalPrefix('api')
  app.enableCors({ origin: webOrigin.split(','), credentials: true })
  await app.register(helmet)
  await app.register(cookie)
}
