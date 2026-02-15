import type { ApiErrorShape } from '../types/api'

export function normalizeApiError(payload: unknown, status = 500): ApiErrorShape {
  const fallback = {
    status,
    message: 'Something went wrong.',
    fieldErrors: {},
  }

  if (!payload || typeof payload !== 'object') {
    return fallback
  }

  const parsed = payload as {
    error?: unknown
    errors?: Record<string, unknown>
  }

  if (typeof parsed.error === 'string' && parsed.error.trim().length > 0) {
    return {
      status,
      message: parsed.error,
      fieldErrors: {},
    }
  }

  if (parsed.errors && typeof parsed.errors === 'object') {
    const fieldErrors: Record<string, string[]> = {}

    for (const [field, value] of Object.entries(parsed.errors)) {
      if (Array.isArray(value)) {
        fieldErrors[field] = value.filter((item): item is string => typeof item === 'string')
      }
    }

    const firstEntry = Object.entries(fieldErrors).find(([, messages]) => messages.length > 0)

    if (firstEntry) {
      return {
        status,
        message: `${firstEntry[0]} ${firstEntry[1][0]}`,
        fieldErrors,
      }
    }

    return {
      status,
      message: 'Validation failed.',
      fieldErrors,
    }
  }

  return fallback
}
