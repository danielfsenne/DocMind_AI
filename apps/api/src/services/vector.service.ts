import { prisma } from '../config/database.js'

export async function insertChunks(
  documentId: string,
  chunks: Array<{ text: string; index: number; embedding: number[] }>,
): Promise<void> {
  for (const chunk of chunks) {
    const vectorStr = `[${chunk.embedding.join(',')}]`

    await prisma.$executeRaw`
      INSERT INTO "DocumentChunk" (id, "documentId", "chunkIndex", text, embedding)
      VALUES (
        gen_random_uuid()::text,
        ${documentId},
        ${chunk.index},
        ${chunk.text},
        ${vectorStr}::vector
      )
    `
  }
}

export async function searchSimilarChunks(
  documentId: string,
  queryEmbedding: number[],
  limit = 5,
): Promise<Array<{ text: string; similarity: number }>> {
  const vectorStr = `[${queryEmbedding.join(',')}]`

  const results = await prisma.$queryRaw<Array<{ text: string; similarity: number }>>`
    SELECT text, 1 - (embedding <=> ${vectorStr}::vector) AS similarity
    FROM "DocumentChunk"
    WHERE "documentId" = ${documentId}
      AND embedding IS NOT NULL
    ORDER BY embedding <=> ${vectorStr}::vector
    LIMIT ${limit}
  `

  return results
}

export async function searchAcrossDocuments(
  userId: string,
  queryEmbedding: number[],
  limit = 10,
): Promise<Array<{ documentId: string; text: string; similarity: number; filename: string }>> {
  const vectorStr = `[${queryEmbedding.join(',')}]`

  return prisma.$queryRaw<
    Array<{ documentId: string; text: string; similarity: number; filename: string }>
  >`
    SELECT
      dc."documentId",
      dc.text,
      1 - (dc.embedding <=> ${vectorStr}::vector) AS similarity,
      d.filename
    FROM "DocumentChunk" dc
    JOIN "Document" d ON d.id = dc."documentId"
    WHERE d."userId" = ${userId}
      AND d.status = 'READY'
      AND dc.embedding IS NOT NULL
    ORDER BY dc.embedding <=> ${vectorStr}::vector
    LIMIT ${limit}
  `
}
