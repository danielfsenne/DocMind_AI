import type { Job } from 'bullmq'
import { prisma } from '../../config/database.js'
import { generateText, SYSTEM_PROMPTS } from '../../services/claude.service.js'
import { logger } from '../../utils/logger.js'

interface SummaryJob {
  documentId: string
  text: string
}

const MODES = [
  { key: 'juridico', prompt: SYSTEM_PROMPTS.summaryJuridico },
  { key: 'financeiro', prompt: SYSTEM_PROMPTS.summaryFinanceiro },
  { key: 'simples', prompt: SYSTEM_PROMPTS.summarySimples },
] as const

export async function handleSummary(job: Job<SummaryJob>) {
  const { documentId, text } = job.data
  const snippet = text.slice(0, 8000)

  for (const mode of MODES) {
    try {
      const content = await generateText(
        mode.prompt,
        `Documento para resumir:\n\n${snippet}`,
        1500,
      )

      await prisma.documentSummary.upsert({
        where: { documentId_mode: { documentId, mode: mode.key } },
        create: { documentId, mode: mode.key, content },
        update: { content },
      })
    } catch (err) {
      logger.warn({ documentId, mode: mode.key, err }, 'Summary generation failed')
    }
  }

  await prisma.document.update({
    where: { id: documentId },
    data: { status: 'READY', processedAt: new Date() },
  })

  logger.info({ documentId }, 'Summaries complete, document READY')
}
