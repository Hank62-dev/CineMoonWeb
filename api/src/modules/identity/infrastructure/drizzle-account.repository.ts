import { and, eq, gt } from 'drizzle-orm'
import type { Database } from '../../../shared/database/database.js'
import { sessions, users } from '../../../shared/database/schema.js'
import type { AccountRepository } from '../application/accounts.js'

const member = { id: users.id, email: users.email, name: users.name, points: users.points, ticketsBought: users.ticketsBought }

export class DrizzleAccountRepository implements AccountRepository {
  constructor(private readonly db: Database) {}

  async create(account: { email: string; name: string; passwordHash: string }) {
    const [row] = await this.db.insert(users).values(account).onConflictDoNothing({ target: users.email }).returning(member)
    return row ?? null
  }
  async findByEmail(email: string) {
    const [row] = await this.db.select({ ...member, passwordHash: users.passwordHash }).from(users).where(eq(users.email, email))
    return row ?? null
  }
  async openSession(session: { tokenHash: string; userId: string; expiresAt: Date }) {
    await this.db.insert(sessions).values(session)
  }
  async findBySession(tokenHash: string, now: Date) {
    const [row] = await this.db.select(member).from(sessions).innerJoin(users, eq(users.id, sessions.userId)).where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
    return row ?? null
  }
  async closeSession(tokenHash: string) {
    await this.db.delete(sessions).where(eq(sessions.tokenHash, tokenHash))
  }
}
