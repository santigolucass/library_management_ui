import { BookOpenCheck, Loader2, Pencil, Trash2 } from 'lucide-react'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import type { Book } from '../../types/api'
import { useAuth } from '../auth/AuthContext'

interface BookListTableProps {
    books: Book[]
    isLoading: boolean
    onEdit: (book: Book) => void
    onDelete: (id: number) => void
    onBorrow: (id: number) => void
    isBorrowing: boolean
}

export function BookListTable({
    books,
    isLoading,
    onEdit,
    onDelete,
    onBorrow,
    isBorrowing,
}: BookListTableProps) {
    const { user } = useAuth()
    const isLibrarian = user?.role === 'librarian'

    return (
        <div className="w-full">
            <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b">
                    <tr className="border-b transition-colors hover:bg-slate-100/50 data-[state=selected]:bg-slate-100">
                        <th className="h-12 px-4 text-left align-middle font-medium text-slate-500">Title</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-slate-500">Author</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-slate-500">Genre</th>
                        <th className="h-12 px-4 text-left align-middle font-medium text-slate-500">Availability</th>
                        <th className="h-12 px-4 text-right align-middle font-medium text-slate-500">Actions</th>
                    </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                    {isLoading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                            <tr key={`skeleton-${index}`} className="border-b transition-colors hover:bg-slate-100/50">
                                <td className="p-4" colSpan={5}>
                                    <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                                </td>
                            </tr>
                        ))
                    ) : books.length ? (
                        books.map((book) => {
                            const isAvailable = book.available_copies > 0
                            return (
                                <tr
                                    key={book.id}
                                    className="border-b transition-colors hover:bg-slate-100/50 data-[state=selected]:bg-slate-100"
                                >
                                    <td className="p-4 align-middle font-medium text-slate-900">{book.title}</td>
                                    <td className="p-4 align-middle text-slate-500">{book.author}</td>
                                    <td className="p-4 align-middle text-slate-500">
                                        <Badge variant="secondary" className="font-normal">
                                            {book.genre}
                                        </Badge>
                                    </td>
                                    <td className="p-4 align-middle">
                                        <div className="flex items-center gap-2">
                                            <Badge variant={isAvailable ? 'success' : 'destructive'} className="rounded-md px-2 py-0.5">
                                                {isAvailable ? 'Available' : 'Out of Stock'}
                                            </Badge>
                                            <span className="text-xs text-slate-500">
                                                ({book.available_copies}/{book.total_copies})
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 align-middle text-right">
                                        <div className="flex justify-end gap-2">
                                            {isLibrarian ? (
                                                <>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onEdit(book)}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                        <span className="sr-only">Edit</span>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                                        onClick={() => {
                                                            if (!window.confirm(`Delete "${book.title}"?`)) {
                                                                return
                                                            }
                                                            onDelete(book.id)
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                        <span className="sr-only">Delete</span>
                                                    </Button>
                                                </>
                                            ) : (
                                                <Button
                                                    disabled={!isAvailable || isBorrowing}
                                                    size="sm"
                                                    onClick={() => onBorrow(book.id)}
                                                >
                                                    {isBorrowing ? (
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    ) : (
                                                        <BookOpenCheck className="mr-2 h-4 w-4" />
                                                    )}
                                                    Borrow
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )
                        })
                    ) : (
                        <tr>
                            <td className="p-4 text-center align-middle text-slate-500" colSpan={5}>
                                No books found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    )
}
