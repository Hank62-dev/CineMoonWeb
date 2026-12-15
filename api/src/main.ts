import { createApp } from './bootstrap.js'
import { loadEnv } from './shared/config/env.js'

const env = loadEnv()
// The web app proxies to this port from the same machine, so its forwarded address can be trusted.
const app = await createApp({ env }, { trustProxy: true })
app.enableShutdownHooks()
await app.listen(env.PORT, '0.0.0.0')
