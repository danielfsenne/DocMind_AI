export interface User {
  id: string
  email: string
  createdAt: string
}

export interface AuthPayload {
  sub: string
  email: string
  iat: number
  exp: number
}

export interface LoginResponse {
  token: string
  refreshToken: string
  user: User
}
