import { Catch, HttpException, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { DomainError } from '../domain-error.js'

/** RFC 9457 responses for every failure. Internal details are logged, never sent. */
@Catch()
export class ProblemFilter implements ExceptionFilter {
  private readonly logger = new Logger('Http')

  catch(error: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp()
    const problem = describe(error)
    if (problem.status >= 500) this.logger.error(error instanceof Error ? error.stack : error)
    void http.getResponse<FastifyReply>().status(problem.status).type('application/problem+json')
      .send({ type: 'about:blank', instance: http.getRequest<FastifyRequest>().url, ...problem })
  }
}

function describe(error: unknown): { status: number; title: string; [key: string]: unknown } {
  if (error instanceof DomainError) return { status: error.status, title: error.message, code: error.code, ...error.details }
  if (error instanceof HttpException) {
    const body = error.getResponse()
    const details = typeof body === 'object' && 'title' in body ? (body as { title: string }) : { title: error.message }
    return { ...details, status: error.getStatus() }
  }
  if (error instanceof Error && 'statusCode' in error && typeof error.statusCode === 'number' && error.statusCode < 500) return { status: error.statusCode, title: error.message }
  return { status: 500, title: 'Internal server error' }
}
