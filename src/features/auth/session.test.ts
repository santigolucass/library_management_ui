import { describe, expect, it } from 'vitest'

import { clearSession, loadSession, saveSession } from './session'

const session = {
  token: 'jwt-token',
  user: {
    id: 7,
    email: 'member@example.com',
    role: 'member' as const,
  },
}

describe('session storage', () => {
  it('saves and loads auth session', () => {
    saveSession(session)
    expect(loadSession()).toEqual(session)
  })

  it('returns null for invalid serialized content', () => {
    localStorage.setItem('library_management.auth', '{invalid-json')
    expect(loadSession()).toBeNull()
  })

  it('clears persisted session', () => {
    saveSession(session)
    clearSession()
    expect(loadSession()).toBeNull()
  })
})
