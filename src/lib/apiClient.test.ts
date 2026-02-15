import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiHttpError, apiRequest } from './apiClient'

describe('apiRequest error handling', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('throws ApiHttpError for non-JSON error payloads', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        headers: new Headers({ 'content-type': 'text/html' }),
        text: async () => '<html>bad gateway</html>',
      }),
    )

    await expect(apiRequest('/books')).rejects.toBeInstanceOf(ApiHttpError)
    await expect(apiRequest('/books')).rejects.toMatchObject({
      status: 502,
      message: 'Something went wrong.',
    })
  })

  it('throws ApiHttpError for malformed JSON error payloads', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => '{broken-json',
      }),
    )

    await expect(apiRequest('/books')).rejects.toBeInstanceOf(ApiHttpError)
    await expect(apiRequest('/books')).rejects.toMatchObject({
      status: 500,
      message: 'Something went wrong.',
    })
  })
})
