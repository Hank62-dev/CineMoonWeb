import { Controller, Delete, Get, HttpCode, Inject, Post, Req, Res, UseGuards } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { ENV, type Env } from '../../../shared/config/env.js'
import { ValidBody } from '../../../shared/http/validated.js'
import { Accounts, SESSION_DAYS } from '../application/accounts.js'
import { tierOf, type Member } from '../domain/member.js'
import { CurrentMember, ReadSession, SESSION_COOKIE } from './session.js'

const credentials = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) })
const registration = z.object({ email: z.email().max(200), name: z.string().trim().min(1).max(80), password: z.string().min(8).max(200) })

const toResponse = (m: Member) => ({ name: m.name, email: m.email, points: m.points, ticketsBought: m.ticketsBought, tier: tierOf(m) })
const SLOW_GUESSING = { default: { limit: 10, ttl: 60_000 } }

@Controller('account')
export class AccountsController {
  constructor(@Inject(Accounts) private readonly accounts: Accounts, @Inject(ENV) private readonly env: Env) {}

  @Get()
  @UseGuards(ReadSession)
  me(@CurrentMember() member: Member | null) {
    return { member: member && toResponse(member) }
  }

  @Post()
  @Throttle(SLOW_GUESSING)
  async register(@ValidBody(registration) body: z.infer<typeof registration>, @Res({ passthrough: true }) reply: FastifyReply) {
    return this.start(await this.accounts.register(body), reply)
  }

  @Post('session')
  @HttpCode(200)
  @Throttle(SLOW_GUESSING)
  async signIn(@ValidBody(credentials) body: z.infer<typeof credentials>, @Res({ passthrough: true }) reply: FastifyReply) {
    return this.start(await this.accounts.signIn(body), reply)
  }

  @Delete('session')
  @HttpCode(204)
  async signOut(@Req() request: FastifyRequest, @Res({ passthrough: true }) reply: FastifyReply) {
    const token = request.cookies[SESSION_COOKIE]
    if (token) await this.accounts.signOut(token)
    reply.clearCookie(SESSION_COOKIE, { path: '/' })
  }

  private start({ member, token }: { member: Member; token: string }, reply: FastifyReply) {
    reply.setCookie(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: this.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_DAYS * 86_400 })
    return { member: toResponse(member) }
  }
}
