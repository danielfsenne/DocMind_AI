import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../middleware/authenticate.js'
import {
  handleUpload,
  handleListDocuments,
  handleGetDocument,
  handleDeleteDocument,
} from './documents.controller.js'

export async function documentsRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate)

  app.post('/upload', handleUpload)
  app.get('/', handleListDocuments)
  app.get('/:id', handleGetDocument)
  app.delete('/:id', handleDeleteDocument)
}
