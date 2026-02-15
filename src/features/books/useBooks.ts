import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'

import { ApiHttpError } from '../../lib/apiClient'
import type { BookCreateInput } from '../../types/api'
import { borrowBook, createBook, deleteBook, listBooks, updateBook } from './booksApi'

export function useBooks(token: string | null, search: string) {
    const queryClient = useQueryClient()

    const booksQuery = useQuery({
        queryKey: ['books', search],
        queryFn: () => listBooks(token!, search),
        enabled: Boolean(token),
    })

    const createMutation = useMutation({
        mutationFn: (payload: BookCreateInput) => createBook(token!, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['books'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        },
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: BookCreateInput }) => updateBook(token!, id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['books'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        },
    })

    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteBook(token!, id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['books'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        },
    })

    const borrowMutation = useMutation({
        mutationFn: (bookId: number) => borrowBook(token!, bookId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['books'] })
            queryClient.invalidateQueries({ queryKey: ['borrowings'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        },
    })

    const currentError = useMemo(() => {
        const errors = [
            booksQuery.error,
            createMutation.error,
            updateMutation.error,
            deleteMutation.error,
            borrowMutation.error,
        ]

        return errors.find((value) => value instanceof ApiHttpError) as ApiHttpError | undefined
    }, [booksQuery.error, createMutation.error, updateMutation.error, deleteMutation.error, borrowMutation.error])

    return {
        booksQuery,
        createMutation,
        updateMutation,
        deleteMutation,
        borrowMutation,
        currentError,
    }
}
