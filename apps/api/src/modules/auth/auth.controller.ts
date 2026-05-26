import type { FastifyReply, FastifyRequest } from 'fastify'
import { registerSchema, loginSchema } from './auth.schema.js'
import { registerUser, loginUser, getUserById } from './auth.service.js'
import { env } from '../../config/index.js'

export async function handleRegister(request: FastifyRequest, reply: FastifyReply) {
  const input = registerSchema.parse(request.body)
  const user = await registerUser(input)

  const token = request.server.jwt.sign(
    { sub: user.id, email: user.email },
    { expiresIn: env.JWT_EXPIRES_IN },
  )

  reply.code(201).send({ token, user })
}

export async function handleLogin(request: FastifyRequest, reply: FastifyReply) {
  const input = loginSchema.parse(request.body)
  const user = await loginUser(input)

  const token = request.server.jwt.sign(
    { sub: user.id, email: user.email },
    { expiresIn: env.JWT_EXPIRES_IN },
  )

  reply.send({ token, user })
}

export async function handleMe(request: FastifyRequest, reply: FastifyReply) {
  const payload = request.user as { sub: string }
  const user = await getUserById(payload.sub)
  if (!user) return reply.code(404).send({ error: 'User not found' })
  reply.send({ user })
}
