'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api } from '@/lib/api'
import { getToken, setToken, removeToken } from '@/lib/auth'
import type { User } from '@/types/api'

interface AuthContext {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthCtx = createContext<AuthContext | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (token) {
      api
        .get<{ user: User }>('/auth/me')
        .then(({ user }) => setUser(user))
        .catch(() => removeToken())
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  async function login(email: string, password: string) {
    const data = await api.post<{ token: string; user: User }>('/auth/login', { email, password })
    setToken(data.token)
    setUser(data.user)
  }

  async function register(email: string, password: string) {
    const data = await api.post<{ token: string; user: User }>('/auth/register', {
      email,
      password,
    })
    setToken(data.token)
    setUser(data.user)
  }

  function logout() {
    removeToken()
    setUser(null)
    window.location.href = '/login'
  }

  return <AuthCtx.Provider value={{ user, loading, login, register, logout }}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
