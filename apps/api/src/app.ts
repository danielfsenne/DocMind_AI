import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import multipart from '@fastify/multipart'
import rateLimit from '@fastify/rate-limit'
import { env } from './config/index.js'
import { errorHandler } from './middleware/errorHandler.js'
import { logger } from './utils/logger.js'

import { authRoutes } from './modules/auth/auth.routes.js'
import { documentsRoutes } from './modules/documents/documents.routes.js'
import { chatRoutes } from './modules/chat/chat.routes.js'
import { searchRoutes } from './modules/search/search.routes.js'
import { extractionRoutes } from './modules/extraction/extraction.routes.js'
import { summaryRoutes } from './modules/summary/summary.routes.js'
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js'

export function buildApp() {
  const app = Fastify({
    logger: false,
    trustProxy: true,
  })

  app.register(cors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
  })

  app.register(jwt, {
    secret: env.JWT_SECRET,
  })

  app.register(multipart, {
    limits: {
      fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024,
    },
  })

  app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })

  app.setErrorHandler(errorHandler)

  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }))

  app.register(authRoutes, { prefix: '/auth' })
  app.register(documentsRoutes, { prefix: '/documents' })
  app.register(chatRoutes, { prefix: '/chat' })
  app.register(searchRoutes, { prefix: '/search' })
  app.register(extractionRoutes, { prefix: '/extraction' })
  app.register(summaryRoutes, { prefix: '/summary' })
  app.register(dashboardRoutes, { prefix: '/dashboard' })

  return app
}
