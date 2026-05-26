import { DropzoneUploader } from '@/components/documents/DropzoneUploader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Brain, Zap, Search, FileText } from 'lucide-react'

const features = [
  { icon: Brain, label: 'OCR Automático', desc: 'PDFs e imagens são convertidos para texto' },
  { icon: Zap, label: 'IA em Segundos', desc: 'Extração, resumo e classificação automáticos' },
  { icon: Search, label: 'Busca Semântica', desc: 'Encontre documentos pelo conteúdo' },
  { icon: FileText, label: 'Chat com Documento', desc: 'Faça perguntas e obtenha respostas precisas' },
]

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Upload de Documento</h2>
        <p className="text-muted-foreground">Envie um PDF ou imagem para análise com IA</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Selecionar Arquivo</CardTitle>
          <CardDescription>Suporte a PDF, JPEG, PNG, WebP e TIFF</CardDescription>
        </CardHeader>
        <CardContent>
          <DropzoneUploader />
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {features.map((f) => {
          const Icon = f.icon
          return (
            <div key={f.label} className="flex items-start gap-3 rounded-lg border p-3">
              <Icon className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
