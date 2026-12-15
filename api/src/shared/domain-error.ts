const STATUS = {
  'email-taken': 409, 'wrong-credentials': 401, 'sign-in-required': 401,
  'not-found': 404, 'seat-taken': 409, 'invalid-seats': 422, 'showtime-started': 422, 'order-expired': 409, 'order-closed': 409, 'unknown-product': 422, 'empty-order': 422,
} as const
export type ErrorCode = keyof typeof STATUS

/** A rule was broken in a way the person can act on. The message is written for them. */
export class DomainError extends Error {
  constructor(readonly code: ErrorCode, message: string, readonly details?: Record<string, unknown>) {
    super(message)
  }
  get status() {
    return STATUS[this.code]
  }
}
