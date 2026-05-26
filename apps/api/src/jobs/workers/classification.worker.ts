import type { Job } from 'bullmq'
import { prisma } from '../../config/database.js'
import { generateText, SYSTEM_PROMPTS } from '../../services/claude.service.js'
import { logger } from '../../utils/logger.js'

interface ClassifyJob {
  documentId: string
  text: string
}

export async function handleClassification(job: Job<ClassifyJob>) {
  const { documentId, text } = job.data
  const snippet = text.slice(0, 3000)

  try {
    const response = await generateText(
      SYSTEM_PROMPTS.classification,
      `Classifique este documento:\n\n${snippet}`,
      200,
    )

    const parsed = JSON.parse(response.trim())
    await prisma.document.update({
      where: { id: documentId },
      data: { docType: parsed.docType },
    })

    logger.info({ documentId, docType: parsed.docType }, 'Classification complete')
  } catch (err) {
    logger.warn({ documentId, err }, 'Classification failed, using fallback')
    await prisma.document.update({
      where: { id: documentId },
      data: { docType: 'outro' },
    })
  }
}
