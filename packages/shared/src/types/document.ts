export type DocumentStatus =
  | 'QUEUED'
  | 'PROCESSING'
  | 'OCR_DONE'
  | 'INDEXED'
  | 'READY'
  | 'ERROR'

export interface Document {
  id: string
  userId: string
  filename: string
  mimeType: string
  status: DocumentStatus
  docType?: string
  pageCount?: number
  createdAt: string
  processedAt?: string
}

export interface DocumentChunk {
  id: string
  documentId: string
  chunkIndex: number
  text: string
}

export interface ProcessingJob {
  documentId: string
  filePath: string
  mimeType: string
}
