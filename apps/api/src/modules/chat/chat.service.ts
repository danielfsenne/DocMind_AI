import { embedText } from '../../services/openai.service.js'
import { searchSimilarChunks } from '../../services/vector.service.js'
import { streamChat, SYSTEM_PROMPTS } from '../../services/claude.service.js'
import { prisma } from '../../config/database.js'

export async function* ragStream(
  documentId: string,
  userId: string,
  question: string,
): AsyncGenerator<string> {
  const doc = await prisma.document.findFirst({
    where: { id: documentId, userId, status: 'READY' },
    select: { id: true },
  })

  if (!doc) {
    yield '[ERRO] Documento não encontrado ou ainda em processamento.'
    return
  }

  const queryEmbedding = await embedText(question)
  const chunks = await searchSimilarChunks(documentId, queryEmbedding, 5)

  if (chunks.length === 0) {
    yield '[ERRO] Nenhum conteúdo relevante encontrado no documento.'
    return
  }

  const context = chunks.map((c, i) => `[Trecho ${i + 1}]\n${c.text}`).join('\n\n---\n\n')

  const systemPrompt = SYSTEM_PROMPTS.chat(context)
  const userMessage = `Pergunta: ${question}`

  yield* streamChat(systemPrompt, userMessage)
}
