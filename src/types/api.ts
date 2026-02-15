export type UserRole = 'librarian' | 'member'

export interface User {
  id: number
  email: string
  role: UserRole
}

export interface AuthResponse {
  user: User
  token: string
}

export interface Book {
  id: number
  title: string
  author: string
  genre: string
  isbn: string
  total_copies: number
  available_copies: number
}

export interface BookCreateInput {
  title: string
  author: string
  genre: string
  isbn: string
  total_copies: number
}

export interface Borrowing {
  id: number
  user_id: number
  book_id: number
  borrowed_at: string
  due_at: string
  returned_at: string | null
  user?: {
    id: number
    email: string
  }
  book?: {
    id: number
    title: string
  }
}

export interface LibrarianDashboard {
  total_books: number
  total_borrowed_books: number
  books_due_today: number
  overdue_members: Array<{
    user_id: number
    email: string
    overdue_count: number
  }>
}

export interface MemberDashboard {
  active_borrowings: Borrowing[]
  overdue_borrowings: Borrowing[]
}

export interface ApiErrorShape {
  status: number
  message: string
  fieldErrors: Record<string, string[]>
}
