import { Queue, Worker, type Job } from 'bullmq'
import { getRedis } from '../config/redis.js'
import { logger } from '../utils/logger.js'

const connection = { connection: getRedis() }

export const documentQueue = new Queue('document-processing', {
  ...connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
})

let worker: Worker | null = null

export async function startWorkers() {
  const { handleOcr } = await import('./workers/ocr.worker.js')
  const { handleEmbedding } = await import('./workers/embedding.worker.js')
  const { handleClassification } = await import('./workers/classification.worker.js')
  const { handleExtraction } = await import('./workers/extraction.worker.js')
  const { handleSummary } = await import('./workers/summary.worker.js')

  worker = new Worker(
    'document-processing',
    async (job: Job) => {
      switch (job.name) {
        case 'process-document':
          return await handleOcr(job)
        case 'embed-document':
          return await handleEmbedding(job)
        case 'classify-document':
          return await handleClassification(job)
        case 'extract-entities':
          return await handleExtraction(job)
        case 'generate-summaries':
          return await handleSummary(job)
        default:
          logger.warn({ jobName: job.name }, 'Unknown job type, skipping')
      }
    },
    {
      connection: getRedis(),
      concurrency: 3,
    },
  )

  worker.on('completed', (job: Job) => logger.info(`Job ${job.name}:${job.id} completed`))
  worker.on('failed', (job: Job | undefined, err: Error) =>
    logger.error({ jobId: job?.id, jobName: job?.name, err: err.message }, 'Job failed'),
  )

  logger.info('Workers started')
}

export async function stopWorkers() {
  await worker?.close()
}
