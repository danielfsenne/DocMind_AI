import type { Job } from 'bullmq'
import { prisma } from '../../config/database.js'
import { readFileBuffer } from '../../services/storage.service.js'
import { extractTextFromPdf } from '../../processors/pdf.processor.js'
import { extractTextFromImage } from '../../processors/image.processor.js'
import { splitIntoChunks } from '../../processors/chunker.js'
import { documentQueue } from '../queues.js'
import { logger } from '../../utils/logger.js'

interface ProcessJob {
  documentId: string
  filePath: string
  mimeType: string
}

export async function handleOcr(job: Job<ProcessJob>) {
  const { documentId, filePath, mimeType } = job.data

  await prisma.document.update({
    where: { id: documentId },
    data: { status: 'PROCESSING' },
  })

  const buffer = await readFileBuffer(filePath)

  let text = ''
  let pageCount = 1

  if (mimeType === 'application/pdf') {
    const result = await extractTextFromPdf(buffer)
    text = result.text
    pageCount = result.pageCount
  } else {
    text = await extractTextFromImage(buffer)
  }

  if (!text.trim()) {
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'ERROR', errorMsg: 'Nenhum texto extraído do documento' },
    })
    return
  }

  const chunks = splitIntoChunks(text, 512, 50)

  await prisma.document.update({
    where: { id: documentId },
    data: { status: 'OCR_DONE', rawText: text, pageCount },
  })

  await documentQueue.add('embed-document', { documentId, chunks })

  logger.info({ documentId, chunks: chunks.length }, 'OCR complete')
}
