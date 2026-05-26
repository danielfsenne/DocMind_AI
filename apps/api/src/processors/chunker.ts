export interface Chunk {
  text: string
  index: number
}

export function splitIntoChunks(
  text: string,
  chunkSize = 512,
  overlap = 50,
): Chunk[] {
  const words = text.split(/\s+/).filter(Boolean)
  const chunks: Chunk[] = []

  let i = 0
  let index = 0

  while (i < words.length) {
    const chunkWords = words.slice(i, i + chunkSize)
    const chunkText = chunkWords.join(' ').trim()

    if (chunkText.length > 0) {
      chunks.push({ text: chunkText, index })
      index++
    }

    i += chunkSize - overlap
  }

  return chunks
}
