import 'server-only'
import { unstable_cache } from 'next/cache'
import type { z } from 'zod'
import { ApiError } from './problem'

const HOP_HEADERS = ['host', 'connection', 'content-length', 'accept-encoding']

/** Sends a request on to the API. API_URL is read per request, so one build runs anywhere. */
export async function forward(request: Request): Promise<Response> {
  const { pathname, search } = new URL(request.url)
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'
  const headers = new Headers(request.headers)
  for (const name of HOP_HEADERS) headers.delete(name)
  return fetch(new URL(pathname + search, process.env.API_URL), { method: request.method, headers, redirect: 'manual', cache: 'no-store', ...(hasBody && { body: await request.arrayBuffer() }) })
}

const load = unstable_cache(async (path: string) => {
  const response = await forward(new Request(`http://internal/api${path}`))
  if (response.status >= 500) throw await ApiError.from(response)
  return { status: response.status, body: (await response.json()) as unknown }
}, ['public-api'], { revalidate: 300 })

/** For public data read by Server Components. Answers are kept for five minutes. */
export async function read<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const { status, body } = await load(path)
  if (status >= 400) throw await ApiError.from(Response.json(body, { status }))
  return schema.parse(body)
}
