import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../middleware/authenticate.js'
import { handleSearch } from './search.controller.js'

export async function searchRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate)
  app.get('/', handleSearch)
}
