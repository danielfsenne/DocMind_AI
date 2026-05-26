import { useState, useCallback } from 'react'
import { getToken } from '@/lib/auth'
import { BASE_URL } from '@/lib/api'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export function useChat(documentId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendMessage = useCallback(
    async (question: string) => {
      setError(null)
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: question,
      }

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: '',
      }

      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setStreaming(true)

      const token = getToken()
      const url = `${BASE_URL}/chat/${documentId}/stream?q=${encodeURIComponent(question)}`

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok || !response.body) {
        setStreaming(false)
        setError('Erro ao conectar com o servidor')
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const text = decoder.decode(value)
          const lines = text.split('\n')

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const data = line.slice(6).trim()

            if (data === '[DONE]') {
              setStreaming(false)
              return
            }

            try {
              const parsed = JSON.parse(data)
              if (parsed.delta) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsg.id ? { ...m, content: m.content + parsed.delta } : m,
                  ),
                )
              } else if (parsed.error) {
                setError(parsed.error)
              }
            } catch {}
          }
        }
      } finally {
        setStreaming(false)
        reader.releaseLock()
      }
    },
    [documentId],
  )

  return { messages, streaming, error, sendMessage, setMessages }
}
