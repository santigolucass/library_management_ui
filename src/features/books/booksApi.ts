import { apiRequest } from '../../lib/apiClient'
import type { Book, BookCreateInput, Borrowing } from '../../types/api'

export async function listBooks(token: string, q: string) {
  const params = new URLSearchParams()
  if (q.trim().length > 0) {
    params.set('q', q.trim())
  }
  const suffix = params.toString() ? `?${params.toString()}` : ''

  const response = await apiRequest<{ data: Book[] }>(`/books${suffix}`, { token })
  return response.data
}

export async function createBook(token: string, payload: BookCreateInput) {
  const response = await apiRequest<{ data: Book }>('/books', {
    method: 'POST',
    token,
    body: payload,
  })
  return response.data
}

export async function updateBook(token: string, id: number, payload: BookCreateInput) {
  const response = await apiRequest<{ data: Book }>(`/books/${id}`, {
    method: 'PATCH',
    token,
    body: payload,
  })
  return response.data
}

export async function deleteBook(token: string, id: number) {
  return apiRequest<void>(`/books/${id}`, {
    method: 'DELETE',
    token,
  })
}

export async function borrowBook(token: string, bookId: number) {
  const response = await apiRequest<{ data: Borrowing }>('/borrowings/borrow', {
    method: 'POST',
    token,
    body: { book_id: bookId },
  })
  return response.data
}
