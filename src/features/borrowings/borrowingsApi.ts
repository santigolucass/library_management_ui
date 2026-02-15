import { apiRequest } from '../../lib/apiClient'
import type { Borrowing } from '../../types/api'

export async function listBorrowings(token: string) {
  const response = await apiRequest<{ data: Borrowing[] }>('/borrowings', { token })
  return response.data
}

export async function returnBorrowing(token: string, borrowingId: number) {
  const response = await apiRequest<{ data: Borrowing }>(`/borrowings/${borrowingId}/return`, {
    method: 'POST',
    token,
  })
  return response.data
}
