import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Document, DocumentDetail } from '@/types/api'

export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: () => api.get<{ documents: Document[] }>('/documents').then((r) => r.documents),
  })
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: ['documents', id],
    queryFn: () =>
      api.get<{ document: DocumentDetail }>(`/documents/${id}`).then((r) => r.document),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (!status || ['READY', 'ERROR'].includes(status)) return false
      return 2000
    },
  })
}

export function useDeleteDocument() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['documents'] }),
  })
}
