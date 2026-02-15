import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { BooksPage } from './BooksPage'
import type { Book } from '../../types/api'

const {
  mockToastSuccess,
  mockToastError,
  mockLogout,
  mockCreateMutateAsync,
  mockDeleteMutate,
} = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
  mockLogout: vi.fn(),
  mockCreateMutateAsync: vi.fn(),
  mockDeleteMutate: vi.fn(),
}))

const sampleBook: Book = {
  id: 1,
  title: 'The Hobbit',
  author: 'J.R.R. Tolkien',
  genre: 'Fantasy',
  isbn: '9780007458424',
  total_copies: 4,
  available_copies: 2,
}

function buildUseBooksState(currentError?: { message: string; status: number }) {
  return {
    booksQuery: {
      data: [sampleBook],
      isLoading: false,
    },
    createMutation: {
      mutateAsync: mockCreateMutateAsync,
      isPending: false,
    },
    updateMutation: {
      mutateAsync: vi.fn(),
      isPending: false,
    },
    deleteMutation: {
      mutate: mockDeleteMutate,
      isPending: false,
    },
    borrowMutation: {
      mutate: vi.fn(),
      isPending: false,
    },
    currentError,
  }
}

let mockUseBooksState = buildUseBooksState()

vi.mock('sonner', () => ({
  toast: {
    success: mockToastSuccess,
    error: mockToastError,
  },
}))

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    token: 'jwt-token',
    user: { id: 1, email: 'librarian@example.com', role: 'librarian', name: 'Librarian' },
    logout: mockLogout,
  }),
}))

vi.mock('../../hooks/useDebounce', () => ({
  useDebounce: (value: string) => value,
}))

vi.mock('./useBooks', () => ({
  useBooks: vi.fn(() => mockUseBooksState),
}))

describe('BooksPage feedback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseBooksState = buildUseBooksState()
  })

  it('shows toast error when API error exists', async () => {
    mockUseBooksState = buildUseBooksState({ message: 'Unable to load books', status: 500 })

    render(<BooksPage />)

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Unable to load books')
    })
    expect(screen.queryByText('Unable to load books')).not.toBeInTheDocument()
  })

  it('shows toast success when creating a book', async () => {
    mockCreateMutateAsync.mockResolvedValueOnce({})

    render(<BooksPage />)

    fireEvent.click(screen.getAllByRole('button', { name: /add book/i })[0])
    fireEvent.change(screen.getByLabelText(/title/i), { target: { value: 'Clean Code' } })
    fireEvent.change(screen.getByLabelText(/author/i), { target: { value: 'Robert C. Martin' } })
    fireEvent.change(screen.getByLabelText(/genre/i), { target: { value: 'Software' } })
    fireEvent.change(screen.getByLabelText(/isbn/i), { target: { value: '9780132350884' } })
    fireEvent.change(screen.getByLabelText(/total copies/i), { target: { value: '6' } })
    fireEvent.click(screen.getByRole('button', { name: /^add book$/i }))

    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledWith('Book created successfully.')
    })
  })

  it('shows toast success when deleting a book', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    mockDeleteMutate.mockImplementation((_id, options) => {
      options?.onSuccess?.()
    })

    render(<BooksPage />)

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i })
    fireEvent.click(deleteButtons[0])

    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledWith('Book deleted successfully.')
    })
  })
})
