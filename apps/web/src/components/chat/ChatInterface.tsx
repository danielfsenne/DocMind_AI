'use client'

import { useRef, useEffect, useState } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { useChat } from '@/hooks/useChat'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const SUGGESTED = [
  'Qual é o objeto principal deste documento?',
  'Existem multas ou penalidades previstas?',
  'Quais são as partes envolvidas?',
  'Quais são os prazos e datas importantes?',
]

export function ChatInterface({ documentId }: { documentId: string }) {
  const { messages, streaming, error, sendMessage } = useChat(documentId)
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend() {
    const q = input.trim()
    if (!q || streaming) return
    setInput('')
    await sendMessage(q)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-12">
            <p className="text-muted-foreground">
              Faça uma pergunta sobre o documento
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTED.map((s) => (
                <button
                  key={s}
                  onClick={() => { setInput(s); }}
                  className="rounded-full border px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'flex',
              msg.role === 'user' ? 'justify-end' : 'justify-start',
            )}
          >
            <div
              className={cn(
                'max-w-[80%] rounded-2xl px-4 py-3 text-sm',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground',
              )}
            >
              {msg.content || (
                msg.role === 'assistant' && streaming ? (
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:0ms]" />
                    <span className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:150ms]" />
                    <span className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:300ms]" />
                  </span>
                ) : null
              )}
            </div>
          </div>
        ))}

        {error && (
          <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="border-t p-4">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Faça uma pergunta sobre o documento..."
            disabled={streaming}
          />
          <Button onClick={handleSend} disabled={!input.trim() || streaming} size="icon">
            {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
