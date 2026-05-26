import type { Job } from 'bullmq'
import { prisma } from '../../config/database.js'
import { embedBatch } from '../../services/openai.service.js'
import { insertChunks } from '../../services/vector.service.js'
import { documentQueue } from '../queues.js'
import { logger } from '../../utils/logger.js'

interface EmbedJob {
  documentId: string
  chunks: Array<{ text: string; index: number }>
}

const BATCH_SIZE = 20

export async function handleEmbedding(job: Job<EmbedJob>) {
  const { documentId, chunks } = job.data

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE)
    const texts = batch.map((c) => c.text)
    const embeddings = await embedBatch(texts)

    const chunksWithEmbeddings = batch.map((c, idx) => ({
      ...c,
      embedding: embeddings[idx],
    }))

    await insertChunks(documentId, chunksWithEmbeddings)
  }

  await prisma.document.update({
    where: { id: documentId },
    data: { status: 'INDEXED' },
  })

  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    select: { rawText: true },
  })

  if (doc?.rawText) {
    await Promise.all([
      documentQueue.add('classify-document', { documentId, text: doc.rawText }),
      documentQueue.add('extract-entities', { documentId, text: doc.rawText }),
      documentQueue.add('generate-summaries', { documentId, text: doc.rawText }),
    ])
  } else {
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'READY', processedAt: new Date() },
    })
  }

  logger.info({ documentId }, 'Embedding complete')
}
