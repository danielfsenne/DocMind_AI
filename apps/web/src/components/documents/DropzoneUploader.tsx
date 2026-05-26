'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useRouter } from 'next/navigation'
import { Upload, FileText, Loader2, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useUpload } from '@/hooks/useUpload'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/tiff': ['.tiff', '.tif'],
}

export function DropzoneUploader() {
  const { upload, progress, uploading, error } = useUpload()
  const [uploaded, setUploaded] = useState(false)
  const [docId, setDocId] = useState<string | null>(null)
  const router = useRouter()

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return
      const file = acceptedFiles[0]

      try {
        const result = await upload(file)
        if (result) {
          setDocId(result.documentId)
          setUploaded(true)
          toast.success('Documento enviado! Processando...')
        }
      } catch {
        toast.error(error || 'Erro ao enviar arquivo')
      }
    },
    [upload, error],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    disabled: uploading || uploaded,
  })

  if (uploaded && docId) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-green-200 bg-green-50 p-10 text-center">
        <CheckCircle className="h-12 w-12 text-green-500" />
        <div>
          <p className="text-lg font-semibold text-green-700">Enviado com sucesso!</p>
          <p className="text-sm text-green-600">O documento está sendo processado pela IA</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => router.push(`/documents/${docId}`)}>Ver Documento</Button>
          <Button variant="outline" onClick={() => router.push('/documents')}>
            Meus Documentos
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12 text-center transition-colors',
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50',
          uploading && 'cursor-not-allowed opacity-60',
        )}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        ) : (
          <Upload className="h-12 w-12 text-muted-foreground" />
        )}
        <div>
          <p className="text-lg font-medium">
            {isDragActive ? 'Solte o arquivo aqui' : 'Arraste e solte ou clique para selecionar'}
          </p>
          <p className="text-sm text-muted-foreground mt-1">PDF, JPEG, PNG, WebP, TIFF • Máx. 50 MB</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <FileText className="h-4 w-4" />
          <span>Contratos, Notas Fiscais, RG, Certidões e mais</span>
        </div>
      </div>

      {uploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Enviando...</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>
      )}
    </div>
  )
}
