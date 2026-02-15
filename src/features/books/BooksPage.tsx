import { Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { useDebounce } from '../../hooks/useDebounce'
import type { Book, BookCreateInput } from '../../types/api'
import { useAuth } from '../auth/AuthContext'
import { BookDialog } from './BookDialog'
import { BookListTable } from './BookListTable'
import { BookStats } from './BookStats'
import { useBooks } from './useBooks'

const initialBookForm: BookCreateInput = {
  title: '',
  author: '',
  genre: '',
  isbn: '',
  total_copies: 1,
}

export function BooksPage() {
  const { token, user, logout } = useAuth()
  const isLibrarian = user?.role === 'librarian'

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)

  const [form, setForm] = useState<BookCreateInput>(initialBookForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const lastErrorMessage = useRef<string | null>(null)

  const {
    booksQuery,
    createMutation,
    updateMutation,
    deleteMutation,
    borrowMutation,
    currentError,
  } = useBooks(token, debouncedSearch)

  useEffect(() => {
    if (currentError?.status === 401) {
      logout()
    }
  }, [currentError, logout])

  useEffect(() => {
    if (!currentError?.message) {
      lastErrorMessage.current = null
      return
    }

    if (lastErrorMessage.current !== currentError.message) {
      toast.error(currentError.message)
      lastErrorMessage.current = currentError.message
    }
  }, [currentError])

  const books = useMemo(() => booksQuery.data ?? [], [booksQuery.data])

  function handleFormChange<K extends keyof BookCreateInput>(key: K, value: BookCreateInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, payload: form })
        toast.success('Book updated successfully.')
      } else {
        await createMutation.mutateAsync(form)
        toast.success('Book created successfully.')
      }
      setIsDialogOpen(false)
      setEditingId(null)
      setForm(initialBookForm)
    } catch {
      // handled by mutation error state
    }
  }

  function handleEdit(book: Book) {
    setEditingId(book.id)
    setForm({
      title: book.title,
      author: book.author,
      genre: book.genre,
      isbn: book.isbn,
      total_copies: book.total_copies,
    })
    setIsDialogOpen(true)
  }

  function handleDelete(id: number) {
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success('Book deleted successfully.'),
    })
  }

  function handleBorrow(id: number) {
    borrowMutation.mutate(id, {
      onSuccess: () => toast.success('Book borrowed successfully.'),
    })
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-8">
      <BookStats books={books} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search books..."
            className="pl-9"
          />
        </div>
        {isLibrarian && (
          <Button
            onClick={() => {
              setEditingId(null)
              setForm(initialBookForm)
              setIsDialogOpen(true)
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Book
          </Button>
        )}
      </div>

      <div className="panel overflow-hidden">
        <BookListTable
          books={books}
          isLoading={booksQuery.isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onBorrow={handleBorrow}
          isBorrowing={borrowMutation.isPending}
        />
      </div>

      <BookDialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open)
          if (!open) {
            setEditingId(null)
            setForm(initialBookForm)
          }
        }}
        form={form}
        onChange={handleFormChange}
        onSubmit={handleSubmit}
        editingId={editingId}
        isSubmitting={isSubmitting}
      />
    </div>
  )
}
