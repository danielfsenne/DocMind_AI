import { buildApp } from './app.js'
import { env } from './config/index.js'
import { logger } from './utils/logger.js'
import { prisma } from './config/database.js'
import { closeRedis } from './config/redis.js'
import { startWorkers, stopWorkers } from './jobs/queues.js'

async function main() {
  const app = buildApp()

  try {
    await prisma.$connect()
    logger.info('✅ Database connected')

    await startWorkers()
    logger.info('✅ Workers started')

    await app.listen({ port: env.API_PORT, host: env.API_HOST })
    logger.info(`🚀 API running at http://localhost:${env.API_PORT}`)
  } catch (err) {
    logger.error(err, 'Failed to start server')
    process.exit(1)
  }

  const shutdown = async () => {
    logger.info('Shutting down...')
    await app.close()
    await stopWorkers()
    await prisma.$disconnect()
    await closeRedis()
    process.exit(0)
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

main()
