import type { Clock } from '../../../shared/clock.js'
import { DomainError } from '../../../shared/domain-error.js'
import type { Member } from '../domain/member.js'

export interface AccountRepository {
  /** Returns null when the email is taken. */
  create(account: { email: string; name: string; passwordHash: string }): Promise<Member | null>
  findByEmail(email: string): Promise<(Member & { passwordHash: string }) | null>
  openSession(session: { tokenHash: string; userId: string; expiresAt: Date }): Promise<void>
  findBySession(tokenHash: string, now: Date): Promise<Member | null>
  closeSession(tokenHash: string): Promise<void>
}
export interface PasswordHasher { hash(password: string): Promise<string>; verify(hash: string, password: string): Promise<boolean> }
export interface SessionTokens { create(): string; digest(token: string): string }

export const SESSION_DAYS = 30
const normalize = (email: string) => email.trim().toLowerCase()

export class Accounts {
  private decoyHash: Promise<string> | undefined
  constructor(private readonly accounts: AccountRepository, private readonly passwords: PasswordHasher, private readonly tokens: SessionTokens, private readonly now: Clock) {}

  async register(input: { email: string; name: string; password: string }) {
    const member = await this.accounts.create({ email: normalize(input.email), name: input.name.trim(), passwordHash: await this.passwords.hash(input.password) })
    if (!member) throw new DomainError('email-taken', 'Email này đã có tài khoản. Hãy đăng nhập.')
    return { member, token: await this.open(member.id) }
  }

  async signIn({ email, password }: { email: string; password: string }) {
    const account = await this.accounts.findByEmail(normalize(email))
    // Hash either way, so response time does not reveal which emails exist.
    const hash = account?.passwordHash ?? (await (this.decoyHash ??= this.passwords.hash('decoy')))
    const matches = await this.passwords.verify(hash, password)
    if (!account || !matches) throw new DomainError('wrong-credentials', 'Email hoặc mật khẩu chưa đúng.')
    const { passwordHash: _hash, ...member } = account
    void _hash
    return { member, token: await this.open(member.id) }
  }

  whoIs(token: string): Promise<Member | null> {
    return this.accounts.findBySession(this.tokens.digest(token), this.now())
  }
  signOut(token: string): Promise<void> {
    return this.accounts.closeSession(this.tokens.digest(token))
  }

  private async open(userId: string): Promise<string> {
    const token = this.tokens.create()
    await this.accounts.openSession({ tokenHash: this.tokens.digest(token), userId, expiresAt: new Date(this.now().getTime() + SESSION_DAYS * 86_400_000) })
    return token
  }
}
