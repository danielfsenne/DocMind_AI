import { prisma } from '../../config/database.js'
import { saveFile, deleteFile } from '../../services/storage.service.js'
import { documentQueue } from '../../jobs/queues.js'
import type { DocumentStatus } from '@prisma/client'

export async function createDocument(
  userId: string,
  filename: string,
  mimeType: string,
  fileBuffer: Buffer,
  fileSize: number,
) {
  const doc = await prisma.document.create({
    data: {
      userId,
      filename,
      mimeType,
      filePath: '',
      fileSize,
      status: 'QUEUED',
    },
  })

  const filePath = await saveFile(userId, doc.id, filename, fileBuffer)

  await prisma.document.update({
    where: { id: doc.id },
    data: { filePath },
  })

  await documentQueue.add('process-document', {
    documentId: doc.id,
    filePath,
    mimeType,
  })

  return { ...doc, filePath, status: 'QUEUED' as DocumentStatus }
}

export async function getUserDocuments(userId: string) {
  return prisma.document.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      filename: true,
      mimeType: true,
      status: true,
      docType: true,
      fileSize: true,
      pageCount: true,
      createdAt: true,
      processedAt: true,
    },
  })
}

export async function getDocumentById(id: string, userId: string) {
  return prisma.document.findFirst({
    where: { id, userId },
    include: {
      entities: true,
      summaries: true,
      _count: { select: { chunks: true } },
    },
  })
}

export async function deleteDocument(id: string, userId: string) {
  const doc = await prisma.document.findFirst({ where: { id, userId } })
  if (!doc) return null

  if (doc.filePath) await deleteFile(doc.filePath)

  await prisma.document.delete({ where: { id } })
  return true
}
