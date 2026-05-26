import type { FastifyReply, FastifyRequest } from 'fastify'
import { prisma } from '../../config/database.js'

export async function handleGetSummary(
  request: FastifyRequest<{ Params: { id: string }; Querystring: { mode?: string } }>,
  reply: FastifyReply,
) {
  const payload = request.user as { sub: string }
  const mode = request.query.mode || 'simples'

  if (!['juridico', 'financeiro', 'simples'].includes(mode)) {
    return reply.code(400).send({ error: 'Modo inválido. Use: juridico, financeiro ou simples' })
  }

  const doc = await prisma.document.findFirst({
    where: { id: request.params.id, userId: payload.sub },
    select: { id: true },
  })
  if (!doc) return reply.code(404).send({ error: 'Documento não encontrado' })

  const summary = await prisma.documentSummary.findUnique({
    where: { documentId_mode: { documentId: request.params.id, mode } },
  })

  if (!summary) {
    return reply.code(404).send({ error: 'Resumo ainda não disponível. Aguarde o processamento.' })
  }

  reply.send({ summary })
}

export async function handleGetAllSummaries(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const payload = request.user as { sub: string }
  const doc = await prisma.document.findFirst({
    where: { id: request.params.id, userId: payload.sub },
    select: { id: true },
  })
  if (!doc) return reply.code(404).send({ error: 'Documento não encontrado' })

  const summaries = await prisma.documentSummary.findMany({
    where: { documentId: request.params.id },
  })

  reply.send({ summaries })
}
