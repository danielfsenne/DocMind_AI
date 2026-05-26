import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../middleware/authenticate.js'
import { handleGetSummary, handleGetAllSummaries } from './summary.controller.js'

export async function summaryRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate)
  app.get('/:id', handleGetSummary)
  app.get('/:id/all', handleGetAllSummaries)
}
