import { apiRequest } from '../../lib/apiClient'
import type { LibrarianDashboard, MemberDashboard } from '../../types/api'

export function getLibrarianDashboard(token: string) {
  return apiRequest<LibrarianDashboard>('/dashboard/librarian', { token })
}

export function getMemberDashboard(token: string) {
  return apiRequest<MemberDashboard>('/dashboard/member', { token })
}
