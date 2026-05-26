'use client'

import { Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import type { DocumentStatus } from '@/types/api'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

const STEPS: Array<{ status: DocumentStatus | null; label: string; progress: number }> = [
  { status: 'QUEUED', label: 'Na fila de processamento', progress: 10 },
  { status: 'PROCESSING', label: 'Extraindo texto (OCR)', progress: 30 },
  { status: 'OCR_DONE', label: 'Texto extraído', progress: 50 },
  { status: 'INDEXED', label: 'Gerando embeddings e vetores', progress: 70 },
  { status: 'READY', label: 'Pronto para uso', progress: 100 },
]

export function ProcessingProgress({ status }: { status: DocumentStatus }) {
  if (status === 'ERROR') {
    return (
      <div className="flex items-center gap-2 text-destructive">
        <AlertCircle className="h-5 w-5" />
        <span>Erro no processamento</span>
      </div>
    )
  }

  if (status === 'READY') {
    return (
      <div className="flex items-center gap-2 text-green-600">
        <CheckCircle className="h-5 w-5" />
        <span>Documento processado com sucesso!</span>
      </div>
    )
  }

  const currentStep = STEPS.find((s) => s.status === status) ?? STEPS[0]

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span className="text-sm font-medium">{currentStep.label}</span>
      </div>
      <Progress value={currentStep.progress} className="h-2" />
      <div className="flex justify-between">
        {STEPS.filter((s) => s.status !== null).map((step) => {
          const stepIndex = STEPS.findIndex((s) => s.status === step.status)
          const currentIndex = STEPS.findIndex((s) => s.status === status)
          const done = stepIndex < currentIndex
          const active = stepIndex === currentIndex

          return (
            <div
              key={step.status}
              className={cn(
                'h-2 w-2 rounded-full',
                done ? 'bg-primary' : active ? 'bg-primary/60 animate-pulse' : 'bg-muted',
              )}
            />
          )
        })}
      </div>
    </div>
  )
}
