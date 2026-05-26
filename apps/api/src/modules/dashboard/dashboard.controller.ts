import type { FastifyReply, FastifyRequest } from 'fastify'
import { getDashboardStats } from './dashboard.service.js'

export async function handleDashboard(request: FastifyRequest, reply: FastifyReply) {
  const payload = request.user as { sub: string }
  const stats = await getDashboardStats(payload.sub)
  reply.send(stats)
}
