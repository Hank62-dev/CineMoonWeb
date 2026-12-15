import { createParamDecorator, Inject, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common'
import type { FastifyRequest } from 'fastify'
import { DomainError } from '../../../shared/domain-error.js'
import { Accounts } from '../application/accounts.js'
import type { Member } from '../domain/member.js'

export const SESSION_COOKIE = 'session'
type WithMember = FastifyRequest & { member?: Member | null }

/** Reads the session cookie. Use together with SignedIn when an account is required. */
@Injectable()
export class ReadSession implements CanActivate {
  constructor(@Inject(Accounts) private readonly accounts: Accounts) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<WithMember>()
    const token = request.cookies[SESSION_COOKIE]
    request.member = token ? await this.accounts.whoIs(token) : null
    return true
  }
}

@Injectable()
export class SignedIn extends ReadSession {
  override async canActivate(context: ExecutionContext) {
    await super.canActivate(context)
    if (!context.switchToHttp().getRequest<WithMember>().member) throw new DomainError('sign-in-required', 'Hãy đăng nhập để tiếp tục.')
    return true
  }
}

export const CurrentMember = createParamDecorator((_: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<WithMember>().member ?? null)
