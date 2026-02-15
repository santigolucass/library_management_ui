import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, BookOpen, Clock3, UserRoundX, Users } from 'lucide-react'
import { useEffect } from 'react'

import { Badge } from '../../components/ui/Badge'
import { ApiHttpError } from '../../lib/apiClient'
import { cn } from '../../lib/utils'
import { useAuth } from '../auth/AuthContext'
import { getLibrarianDashboard, getMemberDashboard } from './dashboardApi'

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ElementType
  className?: string
  iconClassName?: string
}

function StatCard({ label, value, icon: Icon, className, iconClassName }: StatCardProps) {
  return (
    <div className={cn("flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <div className={cn("rounded-full p-2", iconClassName)}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-4 text-2xl font-bold text-slate-900">{value}</div>
    </div>
  )
}

export function DashboardPage() {
  const { token, user, logout } = useAuth()

  const librarianQuery = useQuery({
    queryKey: ['dashboard', 'librarian'],
    queryFn: () => getLibrarianDashboard(token!),
    enabled: user?.role === 'librarian' && Boolean(token),
  })

  const memberQuery = useQuery({
    queryKey: ['dashboard', 'member'],
    queryFn: () => getMemberDashboard(token!),
    enabled: user?.role === 'member' && Boolean(token),
  })

  const currentError =
    (librarianQuery.error instanceof ApiHttpError && librarianQuery.error) ||
    (memberQuery.error instanceof ApiHttpError && memberQuery.error) ||
    null

  useEffect(() => {
    if (currentError?.status === 401) {
      logout()
    }
  }, [currentError, logout])

  const isLoading = librarianQuery.isLoading || memberQuery.isLoading

  if (currentError) {
    return (
      <div className="rounded-md bg-red-50 p-4">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading dashboard</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{currentError.message}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
        <p className="text-slate-500">
          {user?.role === 'librarian'
            ? 'Overview of library operations and member status.'
            : 'Track your personal borrowing activity.'}
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-32 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : user?.role === 'librarian' ? (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              label="Total Books"
              value={librarianQuery.data?.total_books ?? 0}
              icon={BookOpen}
              iconClassName="bg-blue-50 text-blue-600"
            />
            <StatCard
              label="Total Borrowed"
              value={librarianQuery.data?.total_borrowed_books ?? 0}
              icon={Users}
              iconClassName="bg-emerald-50 text-emerald-600"
            />
            <StatCard
              label="Due Today"
              value={librarianQuery.data?.books_due_today ?? 0}
              icon={Clock3}
              iconClassName="bg-amber-50 text-amber-600"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">Overdue Members</h3>
                <Badge variant="destructive">
                  {librarianQuery.data?.overdue_members.length ?? 0} Flagged
                </Badge>
              </div>
            </div>
            <div className="p-6">
              {librarianQuery.data?.overdue_members.length ? (
                <div className="divide-y divide-slate-100">
                  {librarianQuery.data.overdue_members.map((member) => (
                    <div key={member.user_id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-medium text-slate-900">{member.email}</p>
                        <p className="text-sm text-slate-500">ID: {member.user_id}</p>
                      </div>
                      <Badge variant="secondary" className="bg-red-50 text-red-700 hover:bg-red-100">
                        {member.overdue_count} Overdue
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-sm text-slate-500">
                  No overdue members found.
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <StatCard
              label="Active Borrowings"
              value={memberQuery.data?.active_borrowings.length ?? 0}
              icon={BookOpen}
              iconClassName="bg-blue-50 text-blue-600"
            />
            <StatCard
              label="Overdue Borrowings"
              value={memberQuery.data?.overdue_borrowings.length ?? 0}
              icon={UserRoundX}
              iconClassName="bg-red-50 text-red-600"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h3 className="font-semibold text-slate-900">Overdue Details</h3>
            </div>
            <div className="p-6">
              {memberQuery.data?.overdue_borrowings.length ? (
                <div className="divide-y divide-slate-100">
                  {memberQuery.data.overdue_borrowings.map((borrowing) => (
                    <div key={borrowing.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-medium text-slate-900">Book ID: {borrowing.book_id}</p>
                        <p className="text-sm text-slate-500">Due: {new Date(borrowing.due_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-red-600">
                        <AlertTriangle className="h-4 w-4" />
                        Overdue
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-sm text-slate-500">
                  No overdue borrowings. You are in good standing!
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
