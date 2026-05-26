import type { FastifyReply, FastifyRequest } from 'fastify'
import { semanticSearch } from './search.service.js'

export async function handleSearch(
  request: FastifyRequest<{ Querystring: { q: string; limit?: string } }>,
  reply: FastifyReply,
) {
  const payload = request.user as { sub: string }
  const query = request.query.q?.trim()
  const limit = Math.min(parseInt(request.query.limit || '10', 10), 20)

  if (!query) return reply.code(400).send({ error: 'Parâmetro "q" é obrigatório' })

  const results = await semanticSearch(payload.sub, query, limit)
  reply.send({ results, query })
}
