import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import * as schema from './schema.js'

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>
export interface Connection { db: Database; close: () => Promise<void> }
export const DATABASE = Symbol('Database')
export const CONNECTION = Symbol('Connection')

// Beside this file, or under dist/ once everything is bundled into dist/main.js.
const MIGRATIONS = ['./migrations', './shared/database/migrations'].map((path) => fileURLToPath(new URL(path, import.meta.url))).find(existsSync)!
const LOCAL_DATA = resolve('.data/postgres')

/** Connects to Postgres, or to an embedded one (PGlite) when no URL is given. Migrations run either way. */
export async function connect(url: string | undefined, embeddedPath: string = LOCAL_DATA): Promise<Connection> {
  if (url) {
    const [{ default: postgres }, { drizzle }, { migrate }] = await Promise.all([
      import('postgres'), import('drizzle-orm/postgres-js'), import('drizzle-orm/postgres-js/migrator'),
    ])
    // prepare: false keeps it working behind transaction poolers such as Supabase or Neon.
    const client = postgres(url, { max: 5, prepare: false, onnotice: () => {} })
    const db = drizzle(client, { schema })
    await migrate(db, { migrationsFolder: MIGRATIONS })
    return { db, close: () => client.end() }
  }
  const [{ PGlite }, { drizzle }, { migrate }] = await Promise.all([
    import('@electric-sql/pglite'), import('drizzle-orm/pglite'), import('drizzle-orm/pglite/migrator'),
  ])
  if (!embeddedPath.startsWith('memory://')) await mkdir(embeddedPath, { recursive: true })
  const client = new PGlite(embeddedPath)
  const db = drizzle(client, { schema })
  await migrate(db, { migrationsFolder: MIGRATIONS })
  return { db, close: () => client.close() }
}

/** True when a write failed on a unique constraint or primary key. */
export function isUniqueViolation(error: unknown): boolean {
  for (let e = error; e instanceof Error; e = e.cause) if ('code' in e && e.code === '23505') return true
  return false
}
