import { apiRequest } from '../../lib/apiClient'
import type { AuthResponse, UserRole } from '../../types/api'

export async function login(payload: { email: string; password: string }) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: payload,
  })
}

export async function register(payload: { email: string; password: string; role: UserRole }) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: payload,
  })
}

export async function logout(token: string) {
  return apiRequest<void>('/auth/logout', {
    method: 'DELETE',
    token,
  })
}
