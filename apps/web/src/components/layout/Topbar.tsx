'use client'

import { usePathname } from 'next/navigation'

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/documents': 'Meus Documentos',
  '/documents/upload': 'Upload de Documento',
  '/search': 'Busca Semântica',
}

export function Topbar() {
  const pathname = usePathname()
  const title = Object.entries(titles).find(([path]) => pathname.startsWith(path))?.[1] ?? 'DocMind AI'

  return (
    <header className="flex h-16 items-center border-b bg-card px-6">
      <h1 className="text-lg font-semibold">{title}</h1>
    </header>
  )
}
