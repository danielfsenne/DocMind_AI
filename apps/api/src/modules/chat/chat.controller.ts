import type { FastifyReply, FastifyRequest } from 'fastify'
import { ragStream } from './chat.service.js'

export async function handleChatStream(
  request: FastifyRequest<{ Params: { id: string }; Querystring: { q: string } }>,
  reply: FastifyReply,
) {
  const payload = request.user as { sub: string }
  const { id: documentId } = request.params
  const question = request.query.q?.trim()

  if (!question) {
    return reply.code(400).send({ error: 'Parâmetro "q" é obrigatório' })
  }

  reply.raw.setHeader('Content-Type', 'text/event-stream')
  reply.raw.setHeader('Cache-Control', 'no-cache')
  reply.raw.setHeader('Connection', 'keep-alive')
  reply.raw.setHeader('Access-Control-Allow-Origin', '*')
  reply.raw.flushHeaders()

  try {
    for await (const delta of ragStream(documentId, payload.sub, question)) {
      reply.raw.write(`data: ${JSON.stringify({ delta })}\n\n`)
    }
  } catch (err) {
    reply.raw.write(`data: ${JSON.stringify({ error: 'Erro ao gerar resposta' })}\n\n`)
  } finally {
    reply.raw.write('data: [DONE]\n\n')
    reply.raw.end()
  }
}
