export type EntityType =
  | 'CPF'
  | 'CNPJ'
  | 'DATE'
  | 'VALUE'
  | 'NAME'
  | 'CLAUSE'
  | 'PHONE'
  | 'ADDRESS'
  | 'EMAIL'

export interface ExtractedEntity {
  id: string
  documentId: string
  entityType: EntityType
  value: string
  confidence?: number
}

export interface ClassificationResult {
  docType: string
  confidence: number
}

export type SummaryMode = 'juridico' | 'financeiro' | 'simples'

export interface DocumentSummary {
  id: string
  documentId: string
  mode: SummaryMode
  content: string
  createdAt: string
}
