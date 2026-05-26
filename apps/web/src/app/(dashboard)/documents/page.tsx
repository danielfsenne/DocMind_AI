'use client'

import Link from 'next/link'
import { Upload, Loader2, FileQuestion } from 'lucide-react'
import { useDocuments } from '@/hooks/useDocuments'
import { DocumentCard } from '@/components/documents/DocumentCard'
import { Button } from '@/components/ui/button'

export default function DocumentsPage() {
  const { data: documents, isLoading } = useDocuments()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Meus Documentos</h2>
          <p className="text-muted-foreground">{documents?.length ?? 0} documentos</p>
        </div>
        <Button asChild>
          <Link href="/documents/upload">
            <Upload className="h-4 w-4" />
            Upload
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : documents && documents.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed py-20 text-center">
          <FileQuestion className="h-12 w-12 text-muted-foreground" />
          <div>
            <p className="text-lg font-medium">Nenhum documento</p>
            <p className="text-sm text-muted-foreground">Envie seu primeiro documento para começar</p>
          </div>
          <Button asChild>
            <Link href="/documents/upload">
              <Upload className="h-4 w-4" />
              Enviar Documento
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}
