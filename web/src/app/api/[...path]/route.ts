import { forward } from '@/shared/api/server'

async function handler(request: Request): Promise<Response> {
  try {
    const { status, headers, body } = await forward(request)
    const forwarded = new Headers(headers)
    for (const name of ['content-encoding', 'content-length', 'transfer-encoding', 'connection']) forwarded.delete(name)
    return new Response(body, { status, headers: forwarded })
  } catch (error) {
    console.error('API unavailable', error)
    return Response.json({ type: 'about:blank', title: 'API unavailable', status: 502 }, { status: 502, headers: { 'content-type': 'application/problem+json' } })
  }
}
export { handler as DELETE, handler as GET, handler as POST, handler as PUT }
