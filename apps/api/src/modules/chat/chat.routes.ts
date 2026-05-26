import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../middleware/authenticate.js'
import { handleChatStream } from './chat.controller.js'

export async function chatRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate)
  app.get('/:id/stream', handleChatStream)
}
