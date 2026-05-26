import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../middleware/authenticate.js'
import { handleRegister, handleLogin, handleMe } from './auth.controller.js'

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', handleRegister)
  app.post('/login', handleLogin)
  app.get('/me', { preHandler: [authenticate] }, handleMe)
}
