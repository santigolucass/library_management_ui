import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Calendar, CheckCircle2, Clock, RotateCcw } from 'lucide-react'
import { useEffect, useMemo } from 'react'

import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { ApiHttpError } from '../../lib/apiClient'
import { cn } from '../../lib/utils'
import { useAuth } from '../auth/AuthContext'
import { listBorrowings, returnBorrowing } from './borrowingsApi'

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString()
}

interface StatProps {
  label: string
  value: number
  icon: React.ElementType
  className?: string
  iconClassName?: string
}

function Stat({ label, value, icon: Icon, className, iconClassName }: StatProps) {
  return (
    <div className={cn("flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm", className)}>
      <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg", iconClassName)}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      </div>
    </div>
  )
}

export function BorrowingsPage() {
  const queryClient = useQueryClient()
  const { token, user, logout } = useAuth()
  const isLibrarian = user?.role === 'librarian'

  const borrowingsQuery = useQuery({
    queryKey: ['borrowings'],
    queryFn: () => listBorrowings(token!),
    enabled: Boolean(token),
  })

  const returnMutation = useMutation({
    mutationFn: (borrowingId: number) => returnBorrowing(token!, borrowingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['borrowings'] })
      queryClient.invalidateQueries({ queryKey: ['books'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const currentError =
    (borrowingsQuery.error instanceof ApiHttpError && borrowingsQuery.error) ||
    (returnMutation.error instanceof ApiHttpError && returnMutation.error) ||
    null

  useEffect(() => {
    if (currentError?.status === 401) {
      logout()
    }
  }, [currentError, logout])

  const rows = useMemo(() => borrowingsQuery.data ?? [], [borrowingsQuery.data])
  const stats = useMemo(() => {
    const active = rows.filter((item) => !item.returned_at)
    const returned = rows.length - active.length
    const now = Date.now()
    const overdue = active.filter((item) => new Date(item.due_at).getTime() < now).length

    return {
      total: rows.length,
      active: active.length,
      returned,
      overdue,
    }
  }, [rows])

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Borrowings</h1>
        <p className="text-slate-500">
          {isLibrarian
            ? 'Track and manage book loans and returns.'
            : 'View your borrowing history and due dates.'}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Total Borrowings"
          value={stats.total}
          icon={BookOpen}
          iconClassName="bg-blue-50 text-blue-600"
        />
        <Stat
          label="Active Loans"
          value={stats.active}
          icon={Clock}
          iconClassName="bg-amber-50 text-amber-600"
        />
        <Stat
          label="Returned"
          value={stats.returned}
          icon={CheckCircle2}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <Stat
          label="Overdue"
          value={stats.overdue}
          icon={Calendar}
          iconClassName="bg-red-50 text-red-600"
        />
      </div>

      {currentError && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{currentError.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">ID</th>
                <th className="px-6 py-4 font-medium">Book</th>
                <th className="px-6 py-4 font-medium">Member</th>
                <th className="px-6 py-4 font-medium">Borrowed</th>
                <th className="px-6 py-4 font-medium">Due</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {borrowingsQuery.isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td colSpan={7} className="px-6 py-4">
                      <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    No borrowing records found.
                  </td>
                </tr>
              ) : (
                rows.map((item) => {
                  const isReturned = Boolean(item.returned_at)
                  const isOverdue = !isReturned && new Date(item.due_at).getTime() < Date.now()

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-medium text-slate-900">#{item.id}</td>
                      <td className="px-6 py-4 text-slate-600">
                        {item.book?.title} <span className="text-xs text-slate-400">({item.book_id})</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <div className="flex flex-col">
                          <span>{item.user?.email}</span>
                          <span className="text-xs text-slate-400">ID: {item.user_id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{formatDate(item.borrowed_at)}</td>
                      <td className="px-6 py-4 text-slate-600">{formatDate(item.due_at)}</td>
                      <td className="px-6 py-4">
                        {isReturned ? (
                          <Badge variant="success" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100">Returned</Badge>
                        ) : isOverdue ? (
                          <Badge variant="destructive" className="bg-red-50 text-red-700 hover:bg-red-100">Overdue</Badge>
                        ) : (
                          <Badge variant="warning" className="bg-amber-50 text-amber-700 hover:bg-amber-100">Active</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isLibrarian && !isReturned && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => returnMutation.mutate(item.id)}
                            disabled={returnMutation.isPending}
                          >
                            <RotateCcw className="mr-2 h-3 w-3" />
                            Return
                          </Button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
