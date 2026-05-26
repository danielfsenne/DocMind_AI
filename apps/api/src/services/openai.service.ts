import OpenAI from 'openai'
import { env } from '../config/index.js'

let client: OpenAI | null = null

function getClient(): OpenAI {
  if (!client) client = new OpenAI({ apiKey: env.OPENAI_API_KEY })
  return client
}

export async function embedText(text: string): Promise<number[]> {
  const res = await getClient().embeddings.create({
    model: 'text-embedding-3-small',
    input: text.slice(0, 8000),
  })
  return res.data[0].embedding
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  const truncated = texts.map((t) => t.slice(0, 8000))
  const res = await getClient().embeddings.create({
    model: 'text-embedding-3-small',
    input: truncated,
  })
  return res.data.map((d) => d.embedding)
}
