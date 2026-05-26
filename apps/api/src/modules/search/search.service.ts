import { embedText } from '../../services/openai.service.js'
import { searchAcrossDocuments } from '../../services/vector.service.js'

export async function semanticSearch(userId: string, query: string, limit = 10) {
  const embedding = await embedText(query)
  const results = await searchAcrossDocuments(userId, embedding, limit)

  const grouped = new Map<string, { documentId: string; filename: string; excerpts: string[] }>()

  for (const r of results) {
    if (r.similarity < 0.4) continue
    if (!grouped.has(r.documentId)) {
      grouped.set(r.documentId, {
        documentId: r.documentId,
        filename: r.filename,
        excerpts: [],
      })
    }
    grouped.get(r.documentId)!.excerpts.push(r.text.slice(0, 200) + '...')
  }

  return Array.from(grouped.values())
}
