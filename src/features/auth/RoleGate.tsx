import type { UserRole } from '../../types/api'
import { useAuth } from './AuthContext'

export function RoleGate({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { user } = useAuth()

  if (!user || user.role !== role) {
    return null
  }

  return <>{children}</>
}
