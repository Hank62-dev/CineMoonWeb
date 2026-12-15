import { z } from 'zod'

const optional = z.string().optional().transform((value) => value || undefined)
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4100),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  DATABASE_URL: optional,
  CRON_SECRET: optional,
}).refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_URL, { path: ['DATABASE_URL'], message: 'is required in production' })

export type Env = z.infer<typeof schema>
export const ENV = Symbol('Env')

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = schema.safeParse(source)
  if (!result.success) throw new Error(`Invalid environment:\n${z.prettifyError(result.error)}`)
  return result.data
}
