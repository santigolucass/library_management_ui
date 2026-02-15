import { Library, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'

import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ApiHttpError } from '../../lib/apiClient'
import type { UserRole } from '../../types/api'
import { useAuth } from './AuthContext'
import { useLoginMutation, useRegisterMutation } from './useAuthMutations'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('member')
  const [formError, setFormError] = useState<string | null>(null)

  const loginMutation = useLoginMutation()
  const registerMutation = useRegisterMutation()

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const currentMutation = mode === 'login' ? loginMutation : registerMutation

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    try {
      const response =
        mode === 'login'
          ? await loginMutation.mutateAsync({ email, password })
          : await registerMutation.mutateAsync({ email, password, role })

      login({ token: response.token, user: response.user })

      const from = (location.state as { from?: string } | null)?.from
      navigate(from || '/dashboard', { replace: true })
    } catch (error) {
      if (error instanceof ApiHttpError) {
        setFormError(error.message)
      } else {
        setFormError('Unexpected error, please retry.')
      }
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-blue-600">
            <Library className="h-8 w-8" />
            <span className="text-xl font-bold">LibraryOS</span>
          </Link>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900">
            {mode === 'login' ? 'Sign in to your account' : 'Create a new account'}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {mode === 'login' ? 'Or' : 'Already have an account?'}{' '}
            <Link
              to={mode === 'login' ? '/register' : '/login'}
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              {mode === 'login' ? 'create a new account' : 'sign in here'}
            </Link>
          </p>
        </div>

        <div className="bg-white px-6 py-8 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={onSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email address
              </label>
              <div className="mt-1">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="mt-1">
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-slate-700">
                  Role
                </label>
                <div className="mt-1">
                  <select
                    id="role"
                    name="role"
                    className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    <option value="member">Member</option>
                    <option value="librarian">Librarian</option>
                  </select>
                </div>
              </div>
            )}

            {formError && (
              <div className="rounded-md bg-red-50 p-4">
                <div className="flex">
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{formError}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div>
              <Button type="submit" disabled={currentMutation.isPending} className="w-full">
                {currentMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
