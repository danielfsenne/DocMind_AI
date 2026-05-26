import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { ZodError } from 'zod'
import { logger } from '../utils/logger.js'

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  if (error instanceof ZodError) {
    reply.code(400).send({
      error: 'Validation Error',
      message: 'Dados inválidos',
      details: error.flatten().fieldErrors,
    })
    return
  }

  if (error.statusCode) {
    reply.code(error.statusCode).send({
      error: error.name,
      message: error.message,
    })
    return
  }

  logger.error({ err: error, url: request.url }, 'Unhandled error')
  reply.code(500).send({ error: 'Internal Server Error', message: 'Erro interno do servidor' })
}
