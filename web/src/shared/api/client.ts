import type { z } from 'zod'
import { ApiError } from './problem'

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

async function send(method: Method, path: string, body?: unknown) {
  const response = await fetch(`/api${path}`, { method, ...(body !== undefined && { body: JSON.stringify(body), headers: { 'content-type': 'application/json' } }) })
  if (!response.ok) throw await ApiError.from(response)
  return response
}
export async function request<T>(method: Method, path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
  return schema.parse(await (await send(method, path, body)).json())
}
export async function command(method: Method, path: string, body?: unknown): Promise<void> {
  await send(method, path, body)
}
