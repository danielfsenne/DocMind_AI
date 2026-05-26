import type { Job } from 'bullmq'
import { prisma } from '../../config/database.js'
import { generateText, SYSTEM_PROMPTS } from '../../services/claude.service.js'
import { logger } from '../../utils/logger.js'

interface ExtractionJob {
  documentId: string
  text: string
}

export async function handleExtraction(job: Job<ExtractionJob>) {
  const { documentId, text } = job.data
  const snippet = text.slice(0, 6000)

  try {
    const response = await generateText(
      SYSTEM_PROMPTS.extraction,
      `Extraia as entidades deste documento:\n\n${snippet}`,
      1000,
    )

    const parsed = JSON.parse(response.trim())
    const entities: Array<{ type: string; value: string; confidence?: number }> =
      parsed.entities || []

    if (entities.length > 0) {
      await prisma.extractedEntity.createMany({
        data: entities.map((e) => ({
          documentId,
          entityType: e.type,
          value: e.value,
          confidence: e.confidence,
        })),
        skipDuplicates: true,
      })
    }

    logger.info({ documentId, count: entities.length }, 'Extraction complete')
  } catch (err) {
    logger.warn({ documentId, err }, 'Extraction failed')
  } finally {
    await checkAndMarkReady(documentId)
  }
}

async function checkAndMarkReady(documentId: string) {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    select: { status: true },
  })

  if (doc && doc.status === 'INDEXED') {
    const [hasClassification, hasSummary] = await Promise.all([
      prisma.document.findFirst({ where: { id: documentId, docType: { not: null } } }),
      prisma.documentSummary.findFirst({ where: { documentId } }),
    ])

    if (hasClassification && hasSummary) {
      await prisma.document.update({
        where: { id: documentId },
        data: { status: 'READY', processedAt: new Date() },
      })
    }
  }
}
