import type { FastifyReply, FastifyRequest } from 'fastify'
import { prisma } from '../../config/database.js'

export async function handleGetEntities(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const payload = request.user as { sub: string }
  const doc = await prisma.document.findFirst({
    where: { id: request.params.id, userId: payload.sub },
    select: { id: true },
  })
  if (!doc) return reply.code(404).send({ error: 'Documento não encontrado' })

  const entities = await prisma.extractedEntity.findMany({
    where: { documentId: request.params.id },
    orderBy: { entityType: 'asc' },
  })

  reply.send({ entities })
}
