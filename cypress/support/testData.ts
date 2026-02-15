import type { TestUser } from './commands'

export const API_BASE_PATTERN = '**/api/v1'

export const memberUser: TestUser = {
  id: 7,
  email: 'member@example.com',
  role: 'member',
}

export const librarianUser: TestUser = {
  id: 3,
  email: 'librarian@example.com',
  role: 'librarian',
}

export const booksFixture = [
  {
    id: 1,
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    genre: 'Fantasy',
    isbn: '9780007458424',
    total_copies: 4,
    available_copies: 2,
  },
  {
    id: 2,
    title: 'Dune',
    author: 'Frank Herbert',
    genre: 'Sci-Fi',
    isbn: '9780441172719',
    total_copies: 3,
    available_copies: 0,
  },
]

export const borrowingsFixture = [
  {
    id: 101,
    user_id: 7,
    book_id: 1,
    borrowed_at: '2026-02-10T10:00:00.000Z',
    due_at: '2026-02-20T10:00:00.000Z',
    returned_at: null,
  },
  {
    id: 102,
    user_id: 7,
    book_id: 2,
    borrowed_at: '2026-01-05T10:00:00.000Z',
    due_at: '2026-01-15T10:00:00.000Z',
    returned_at: '2026-01-14T10:00:00.000Z',
  },
]

export const librarianDashboardFixture = {
  total_books: 40,
  total_borrowed_books: 14,
  books_due_today: 3,
  overdue_members: [
    {
      user_id: 7,
      email: 'member@example.com',
      overdue_count: 2,
    },
  ],
}

export const memberDashboardFixture = {
  active_borrowings: [borrowingsFixture[0]],
  overdue_borrowings: [borrowingsFixture[1]],
}
