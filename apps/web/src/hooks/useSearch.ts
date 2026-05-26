import { useState } from 'react'
import { api } from '@/lib/api'
import type { SearchResult } from '@/types/api'

export function useSearch() {
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function search(q: string) {
    if (!q.trim()) return
    setLoading(true)
    setError(null)
    setQuery(q)

    try {
      const data = await api.get<{ results: SearchResult[] }>(`/search?q=${encodeURIComponent(q)}`)
      setResults(data.results)
    } catch (err) {
      setError('Erro ao realizar busca')
    } finally {
      setLoading(false)
    }
  }

  return { results, loading, query, error, search }
}
