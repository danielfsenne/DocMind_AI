import pino from 'pino'
import { env } from '../config/index.js'

export const logger = pino({
  level: 'info',
  transport:
    env.NODE_ENV === 'development'
      ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'HH:MM:ss' } }
      : undefined,
})
