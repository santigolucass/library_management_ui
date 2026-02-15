import { normalizeApiError } from './errors'

const DEFAULT_API_BASE_URL = 'http://localhost:3000/api/v1'

export class ApiHttpError extends Error {
  status: number
  fieldErrors: Record<string, string[]>

  constructor(message: string, status: number, fieldErrors: Record<string, string[]>) {
    super(message)
    this.name = 'ApiHttpError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export function getApiBaseUrl(): string {
  const value = import.meta.env.VITE_API_BASE_URL as string | undefined
  return (value ?? DEFAULT_API_BASE_URL).replace(/\/+$/, '')
}

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string | null
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  const text = await response.text()
  let payload: unknown = null
  if (text) {
    try {
      payload = JSON.parse(text) as unknown
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    const normalized = normalizeApiError(payload, response.status)
    throw new ApiHttpError(normalized.message, normalized.status, normalized.fieldErrors)
  }

  if (payload === null) {
    return null as T
  }

  return payload as T
}
