import { NestFactory } from '@nestjs/core'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module.js'
import { configure, createAdapter } from './bootstrap.js'
import { loadEnv } from './shared/config/env.js'

const env = loadEnv()
const app = await NestFactory.create<NestFastifyApplication>(AppModule.with({ env }), createAdapter())
await configure(app, env.WEB_ORIGIN)
app.enableShutdownHooks()
await app.listen(env.PORT, '0.0.0.0')
