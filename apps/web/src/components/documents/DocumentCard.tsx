'use client'

import Link from 'next/link'
import { FileText, FileImage, Trash2, Clock } from 'lucide-react'
import { toast } from 'sonner'
import type { Document } from '@/types/api'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DocumentStatusBadge } from './DocumentStatusBadge'
import { useDeleteDocument } from '@/hooks/useDocuments'
import { formatBytes, formatDate } from '@/lib/utils'

const DOC_TYPE_LABELS: Record<string, string> = {
  contrato: 'Contrato',
  nota_fiscal: 'Nota Fiscal',
  recibo: 'Recibo',
  rg: 'RG',
  cpf: 'CPF',
  cnpj: 'CNPJ',
  certidao: 'Certidão',
  procuracao: 'Procuração',
  escritura: 'Escritura',
  laudo: 'Laudo',
  relatorio: 'Relatório',
  outro: 'Outro',
}

export function DocumentCard({ doc }: { doc: Document }) {
  const { mutate: deleteDoc, isPending } = useDeleteDocument()
  const isPdf = doc.mimeType === 'application/pdf'

  function handleDelete(e: React.MouseEvent) {
    e.preventDefault()
    if (!confirm('Remover este documento?')) return
    deleteDoc(doc.id, {
      onSuccess: () => toast.success('Documento removido'),
      onError: () => toast.error('Erro ao remover'),
    })
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <Link href={`/documents/${doc.id}`} className="block">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 rounded-lg bg-primary/10 p-2">
              {isPdf ? (
                <FileText className="h-6 w-6 text-primary" />
              ) : (
                <FileImage className="h-6 w-6 text-primary" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-sm">{doc.filename}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <DocumentStatusBadge status={doc.status} />
                {doc.docType && (
                  <span className="text-xs text-muted-foreground">
                    {DOC_TYPE_LABELS[doc.docType] ?? doc.docType}
                  </span>
                )}
              </div>
              <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                <span>{formatBytes(doc.fileSize)}</span>
                {doc.pageCount && <span>{doc.pageCount} páginas</span>}
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDate(doc.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </Link>
        <div className="mt-3 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={isPending}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
