import { prisma } from '../../config/database.js'
import { hashPassword, comparePassword } from '../../utils/hash.js'
import type { RegisterInput, LoginInput } from './auth.schema.js'

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) {
    const err = new Error('Email já cadastrado') as Error & { statusCode: number }
    err.statusCode = 409
    throw err
  }

  const passwordHash = await hashPassword(input.password)
  const user = await prisma.user.create({
    data: { email: input.email, passwordHash },
    select: { id: true, email: true, createdAt: true },
  })

  return user
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  if (!user) {
    const err = new Error('Credenciais inválidas') as Error & { statusCode: number }
    err.statusCode = 401
    throw err
  }

  const valid = await comparePassword(input.password, user.passwordHash)
  if (!valid) {
    const err = new Error('Credenciais inválidas') as Error & { statusCode: number }
    err.statusCode = 401
    throw err
  }

  return { id: user.id, email: user.email, createdAt: user.createdAt }
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, createdAt: true },
  })
}
