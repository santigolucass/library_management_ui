import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { AuthProvider } from './AuthContext'
import { RequireAuth } from './RequireAuth'

describe('RequireAuth', () => {
  it('redirects guests to /login', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/books']}>
          <Routes>
            <Route path="/login" element={<p>Login Page</p>} />
            <Route
              path="/books"
              element={
                <RequireAuth>
                  <p>Books Page</p>
                </RequireAuth>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    )

    expect(screen.getByText('Login Page')).toBeInTheDocument()
  })
})
