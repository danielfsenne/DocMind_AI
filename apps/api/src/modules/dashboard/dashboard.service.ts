import { prisma } from '../../config/database.js'

export async function getDashboardStats(userId: string) {
  const [totalDocuments, byStatus, byType, recentDocuments] = await Promise.all([
    prisma.document.count({ where: { userId } }),

    prisma.document.groupBy({
      by: ['status'],
      where: { userId },
      _count: { status: true },
    }),

    prisma.document.groupBy({
      by: ['docType'],
      where: { userId, status: 'READY', docType: { not: null } },
      _count: { docType: true },
    }),

    prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        filename: true,
        status: true,
        docType: true,
        createdAt: true,
      },
    }),
  ])

  const readyCount = byStatus.find((s) => s.status === 'READY')?._count.status ?? 0
  const processingCount =
    byStatus
      .filter((s) => ['QUEUED', 'PROCESSING', 'OCR_DONE', 'INDEXED'].includes(s.status))
      .reduce((acc, s) => acc + s._count.status, 0)

  return {
    totalDocuments,
    readyDocuments: readyCount,
    processingDocuments: processingCount,
    documentsByType: byType.map((t) => ({
      type: t.docType || 'outro',
      count: t._count.docType,
    })),
    recentDocuments,
  }
}
