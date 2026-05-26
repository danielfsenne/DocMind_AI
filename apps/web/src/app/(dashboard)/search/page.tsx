'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Search, Loader2, FileText } from 'lucide-react'
import { useSearch } from '@/hooks/useSearch'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function SearchPage() {
  const { results, loading, query, error, search } = useSearch()
  const [input, setInput] = useState('')

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    search(input)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Busca Semântica</h2>
        <p className="text-muted-foreground">Encontre documentos pelo conteúdo, não apenas pelo nome</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ex: contratos com multa, notas fiscais de julho, documentos com CNPJ..."
          className="flex-1"
        />
        <Button type="submit" disabled={loading || !input.trim()}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Buscar
        </Button>
      </form>

      {error && (
        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
      )}

      {query && !loading && (
        <p className="text-sm text-muted-foreground">
          {results.length} resultado{results.length !== 1 ? 's' : ''} para &quot;{query}&quot;
        </p>
      )}

      <div className="space-y-4">
        {results.map((result) => (
          <Card key={result.documentId} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <Link href={`/documents/${result.documentId}`} className="block">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="font-medium">{result.filename}</span>
                </div>
                <div className="space-y-2">
                  {result.excerpts.map((excerpt, i) => (
                    <p key={i} className="text-sm text-muted-foreground bg-accent/50 rounded p-2 line-clamp-2">
                      ...{excerpt}
                    </p>
                  ))}
                </div>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {!loading && results.length === 0 && query && (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <Search className="h-12 w-12 text-muted-foreground" />
          <p className="font-medium">Nenhum resultado encontrado</p>
          <p className="text-sm text-muted-foreground">Tente usar outras palavras</p>
        </div>
      )}
    </div>
  )
}
