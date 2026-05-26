'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { FileText, CheckCircle, Loader2, Upload } from 'lucide-react'
import { api } from '@/lib/api'
import type { DashboardStats } from '@/types/api'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { DocumentTypeChart } from '@/components/dashboard/DocumentTypeChart'
import { DocumentStatusBadge } from '@/components/documents/DocumentStatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get<DashboardStats>('/dashboard'),
    refetchInterval: 10000,
  })

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Visão Geral</h2>
          <p className="text-muted-foreground">Acompanhe seus documentos</p>
        </div>
        <Button asChild>
          <Link href="/documents/upload">
            <Upload className="h-4 w-4" />
            Novo Documento
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          title="Total de Documentos"
          value={data?.totalDocuments ?? 0}
          icon={FileText}
        />
        <MetricCard
          title="Prontos"
          value={data?.readyDocuments ?? 0}
          icon={CheckCircle}
          color="text-green-600"
        />
        <MetricCard
          title="Em Processamento"
          value={data?.processingDocuments ?? 0}
          description="Processando agora"
          icon={Loader2}
          color="text-blue-600"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Documentos por Tipo</CardTitle>
          </CardHeader>
          <CardContent>
            <DocumentTypeChart data={data?.documentsByType ?? []} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(data?.recentDocuments ?? []).map((doc) => (
                <Link key={doc.id} href={`/documents/${doc.id}`}>
                  <div className="flex items-center justify-between rounded-lg p-2 hover:bg-accent transition-colors">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                      <span className="truncate text-sm">{doc.filename}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      <DocumentStatusBadge status={doc.status} />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(doc.createdAt)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
              {(data?.recentDocuments ?? []).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhum documento ainda.{' '}
                  <Link href="/documents/upload" className="text-primary hover:underline">
                    Envie o primeiro!
                  </Link>
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
