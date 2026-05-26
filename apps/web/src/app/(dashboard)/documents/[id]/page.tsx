'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, MessageSquare, FileText, Tag, AlertCircle } from 'lucide-react'
import { useDocument } from '@/hooks/useDocuments'
import { ProcessingProgress } from '@/components/documents/ProcessingProgress'
import { DocumentStatusBadge } from '@/components/documents/DocumentStatusBadge'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { ExtractedEntity, DocumentSummary } from '@/types/api'

type Tab = 'chat' | 'summary' | 'extraction'

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { data: doc, isLoading } = useDocument(id)
  const [tab, setTab] = useState<Tab>('chat')

  const { data: entities } = useQuery({
    queryKey: ['entities', id],
    queryFn: () => api.get<{ entities: ExtractedEntity[] }>(`/extraction/${id}`).then((r) => r.entities),
    enabled: doc?.status === 'READY',
  })

  const { data: summariesData } = useQuery({
    queryKey: ['summaries', id],
    queryFn: () => api.get<{ summaries: DocumentSummary[] }>(`/summary/${id}/all`).then((r) => r.summaries),
    enabled: doc?.status === 'READY',
  })
  const [summaryMode, setSummaryMode] = useState<'simples' | 'juridico' | 'financeiro'>('simples')

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!doc) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <p>Documento não encontrado</p>
        <Button onClick={() => router.push('/documents')} variant="outline">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Button>
      </div>
    )
  }

  const notReady = doc.status !== 'READY'
  const activeSummary = summariesData?.find((s) => s.mode === summaryMode)

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push('/documents')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <h2 className="truncate font-semibold">{doc.filename}</h2>
          <div className="flex items-center gap-2 mt-1">
            <DocumentStatusBadge status={doc.status} />
            {doc.docType && (
              <span className="text-xs text-muted-foreground capitalize">{doc.docType}</span>
            )}
            {doc.pageCount && (
              <span className="text-xs text-muted-foreground">{doc.pageCount} páginas</span>
            )}
          </div>
        </div>
      </div>

      {notReady ? (
        <Card>
          <CardContent className="p-6">
            <ProcessingProgress status={doc.status} />
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-1 flex-col min-h-0">
          <div className="flex gap-1 border-b pb-0">
            {(['chat', 'summary', 'extraction'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 transition-colors',
                  tab === t
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {t === 'chat' && <MessageSquare className="h-4 w-4" />}
                {t === 'summary' && <FileText className="h-4 w-4" />}
                {t === 'extraction' && <Tag className="h-4 w-4" />}
                {t === 'chat' ? 'Chat' : t === 'summary' ? 'Resumo' : 'Extração'}
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 mt-4">
            {tab === 'chat' && (
              <Card className="h-full flex flex-col" style={{ height: 'calc(100vh - 280px)' }}>
                <ChatInterface documentId={id} />
              </Card>
            )}

            {tab === 'summary' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  {(['simples', 'juridico', 'financeiro'] as const).map((m) => (
                    <Button
                      key={m}
                      size="sm"
                      variant={summaryMode === m ? 'default' : 'outline'}
                      onClick={() => setSummaryMode(m)}
                      className="capitalize"
                    >
                      {m}
                    </Button>
                  ))}
                </div>
                <Card>
                  <CardContent className="p-6">
                    {activeSummary ? (
                      <div className="prose prose-sm max-w-none whitespace-pre-wrap">
                        {activeSummary.content}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Resumo ainda sendo gerado...</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {tab === 'extraction' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Entidades Extraídas</CardTitle>
                </CardHeader>
                <CardContent>
                  {entities && entities.length > 0 ? (
                    <div className="space-y-2">
                      {entities.map((e) => (
                        <div key={e.id} className="flex items-center justify-between rounded-lg border p-3">
                          <div>
                            <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                              {e.entityType}
                            </span>
                            <p className="text-sm mt-0.5">{e.value}</p>
                          </div>
                          {e.confidence && (
                            <span className="text-xs text-muted-foreground">
                              {Math.round(e.confidence * 100)}%
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Nenhuma entidade encontrada</p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
