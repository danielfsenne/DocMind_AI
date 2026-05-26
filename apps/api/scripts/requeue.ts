import { documentQueue } from '../src/jobs/queues.js'
import { prisma } from '../src/config/database.js'

const docs = await prisma.document.findMany({
  where: { status: 'QUEUED' },
  select: { id: true, filePath: true, mimeType: true },
})

for (const doc of docs) {
  const normalized = doc.filePath.split('\\').join('/')
  await documentQueue.add('process-document', {
    documentId: doc.id,
    filePath: normalized,
    mimeType: doc.mimeType,
  })
  console.log('Enqueued:', doc.id, '| path:', normalized)
}

await prisma.$disconnect()
process.exit(0)
