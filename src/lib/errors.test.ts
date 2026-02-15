import { describe, expect, it } from 'vitest'

import { normalizeApiError } from './errors'

describe('normalizeApiError', () => {
  it('uses top-level error message', () => {
    expect(normalizeApiError({ error: 'Unauthorized' }, 401)).toEqual({
      message: 'Unauthorized',
      fieldErrors: {},
      status: 401,
    })
  })

  it('extracts first field validation error', () => {
    expect(
      normalizeApiError(
        { errors: { title: ['cannot be blank'], isbn: ['has already been taken'] } },
        422,
      ),
    ).toEqual({
      message: 'title cannot be blank',
      fieldErrors: {
        title: ['cannot be blank'],
        isbn: ['has already been taken'],
      },
      status: 422,
    })
  })

  it('falls back to a generic message', () => {
    expect(normalizeApiError(null, 500).message).toBe('Something went wrong.')
  })
})
