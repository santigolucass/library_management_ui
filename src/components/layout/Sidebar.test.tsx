import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Sidebar } from './Sidebar'

const { logoutApiMock, localLogoutMock } = vi.hoisted(() => ({
  logoutApiMock: vi.fn(),
  localLogoutMock: vi.fn(),
}))

vi.mock('../../features/auth/authApi', () => ({
  logout: logoutApiMock,
}))

vi.mock('../../features/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, email: 'member@example.com', role: 'member' as const },
    token: 'jwt-token',
    logout: localLogoutMock,
  }),
}))

describe('Sidebar sign out', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    logoutApiMock.mockReset()
    localLogoutMock.mockReset()
  })

  it('revokes token remotely before clearing local session', async () => {
    logoutApiMock.mockResolvedValue(undefined)

    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    await waitFor(() => {
      expect(logoutApiMock).toHaveBeenCalledWith('jwt-token')
      expect(localLogoutMock).toHaveBeenCalledTimes(1)
    })
  })

  it('still clears local session if remote revocation fails', async () => {
    logoutApiMock.mockRejectedValue(new Error('network error'))

    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    await waitFor(() => {
      expect(localLogoutMock).toHaveBeenCalledTimes(1)
    })
  })
})
