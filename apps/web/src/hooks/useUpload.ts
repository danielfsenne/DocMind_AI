import { useState } from 'react'
import { getToken } from '@/lib/auth'
import { BASE_URL } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'

export function useUpload() {
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const qc = useQueryClient()

  async function upload(file: File): Promise<{ documentId: string } | null> {
    setUploading(true)
    setProgress(0)
    setError(null)

    return new Promise((resolve, reject) => {
      const formData = new FormData()
      formData.append('file', file)

      const xhr = new XMLHttpRequest()

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100))
      }

      xhr.onload = () => {
        setUploading(false)
        if (xhr.status === 202) {
          const data = JSON.parse(xhr.responseText)
          qc.invalidateQueries({ queryKey: ['documents'] })
          resolve(data)
        } else {
          const err = JSON.parse(xhr.responseText)
          setError(err.error || 'Erro ao enviar arquivo')
          reject(new Error(err.error))
        }
      }

      xhr.onerror = () => {
        setUploading(false)
        setError('Erro de rede')
        reject(new Error('Network error'))
      }

      xhr.open('POST', `${BASE_URL}/documents/upload`)
      const token = getToken()
      if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
      xhr.send(formData)
    })
  }

  return { upload, progress, uploading, error }
}
