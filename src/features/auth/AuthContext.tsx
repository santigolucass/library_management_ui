import { createContext, useContext, useMemo, useState } from 'react'

import type { User } from '../../types/api'
import { clearSession, loadSession, saveSession, type AuthSession } from './session'

interface AuthContextValue {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  login: (session: AuthSession) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => loadSession()?.token ?? null)
  const [user, setUser] = useState<User | null>(() => loadSession()?.user ?? null)

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login: (session) => {
        setToken(session.token)
        setUser(session.user)
        saveSession(session)
      },
      logout: () => {
        setToken(null)
        setUser(null)
        clearSession()
      },
    }),
    [token, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
