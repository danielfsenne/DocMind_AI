import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../middleware/authenticate.js'
import { handleDashboard } from './dashboard.controller.js'

export async function dashboardRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate)
  app.get('/', handleDashboard)
}
