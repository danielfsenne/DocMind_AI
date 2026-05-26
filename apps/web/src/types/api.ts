export type DocumentStatus =
  | 'QUEUED'
  | 'PROCESSING'
  | 'OCR_DONE'
  | 'INDEXED'
  | 'READY'
  | 'ERROR'

export interface User {
  id: string
  email: string
  createdAt: string
}

export interface Document {
  id: string
  filename: string
  mimeType: string
  status: DocumentStatus
  docType?: string
  fileSize: number
  pageCount?: number
  createdAt: string
  processedAt?: string
}

export interface DocumentDetail extends Document {
  rawText?: string
  entities: ExtractedEntity[]
  summaries: DocumentSummary[]
  _count: { chunks: number }
}

export interface ExtractedEntity {
  id: string
  documentId: string
  entityType: string
  value: string
  confidence?: number
}

export interface DocumentSummary {
  id: string
  documentId: string
  mode: string
  content: string
  createdAt: string
}

export interface SearchResult {
  documentId: string
  filename: string
  excerpts: string[]
}

export interface DashboardStats {
  totalDocuments: number
  readyDocuments: number
  processingDocuments: number
  documentsByType: Array<{ type: string; count: number }>
  recentDocuments: Array<{
    id: string
    filename: string
    status: DocumentStatus
    docType?: string
    createdAt: string
  }>
}
