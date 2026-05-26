import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../middleware/authenticate.js'
import { handleGetEntities } from './extraction.controller.js'

export async function extractionRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate)
  app.get('/:id', handleGetEntities)
}
