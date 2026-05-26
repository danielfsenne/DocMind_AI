export type MessageRole = 'user' | 'assistant'

export interface Message {
  id: string
  role: MessageRole
  content: string
  createdAt: string
}

export interface ChatStreamDelta {
  delta: string
}

export interface ChatRequest {
  question: string
}
