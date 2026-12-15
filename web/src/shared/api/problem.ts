import { z } from 'zod'

const problemSchema = z.object({ title: z.string(), code: z.string().optional(), seats: z.array(z.string()).optional() })
const FALLBACK = 'Chưa kết nối được với rạp. Kiểm tra mạng rồi thử lại.'

/** A failed API call. `message` is written for the person using the site. */
export class ApiError extends Error {
  constructor(readonly status: number, message: string, readonly code?: string, readonly seats?: string[]) {
    super(message)
  }
  static async from(response: Response): Promise<ApiError> {
    const problem = problemSchema.safeParse(await response.json().catch(() => null))
    if (!problem.success || response.status >= 500) return new ApiError(response.status, FALLBACK)
    return new ApiError(response.status, problem.data.title, problem.data.code, problem.data.seats)
  }
}
export const messageOf = (error: unknown) => (error instanceof ApiError ? error.message : FALLBACK)
