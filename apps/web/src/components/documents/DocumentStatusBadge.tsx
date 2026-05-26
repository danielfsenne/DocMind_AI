import { Badge } from '@/components/ui/badge'
import type { DocumentStatus } from '@/types/api'

const STATUS_CONFIG: Record<
  DocumentStatus,
  { label: string; variant: 'success' | 'warning' | 'processing' | 'destructive' | 'secondary' }
> = {
  QUEUED: { label: 'Na fila', variant: 'secondary' },
  PROCESSING: { label: 'Processando', variant: 'processing' },
  OCR_DONE: { label: 'OCR concluído', variant: 'processing' },
  INDEXED: { label: 'Indexando', variant: 'processing' },
  READY: { label: 'Pronto', variant: 'success' },
  ERROR: { label: 'Erro', variant: 'destructive' },
}

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  const config = STATUS_CONFIG[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}
