import { BookOpen, BookUp, Library, Users } from 'lucide-react'
import { useMemo } from 'react'

import { useAuth } from '../auth/AuthContext'
import type { Book } from '../../types/api'
import { cn } from '../../lib/utils'

interface BookStatsProps {
    books: Book[]
}

export function BookStats({ books }: BookStatsProps) {
    const { user } = useAuth()
    const isLibrarian = user?.role === 'librarian'

    const totals = useMemo(() => {
        const totalTitles = books.length
        const totalCopies = books.reduce((sum, item) => sum + item.total_copies, 0)
        const availableCopies = books.reduce((sum, item) => sum + item.available_copies, 0)

        return {
            totalTitles,
            totalCopies,
            availableCopies,
            borrowedCopies: Math.max(totalCopies - availableCopies, 0),
        }
    }, [books])

    const stats = [
        {
            label: 'Total Titles',
            value: totals.totalTitles,
            icon: Library,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
        },
        {
            label: 'Available Copies',
            value: totals.availableCopies,
            icon: BookOpen,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
        },
        {
            label: 'Borrowed',
            value: totals.borrowedCopies,
            icon: Users,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
        },
        {
            label: 'Total Inventory',
            value: totals.totalCopies,
            icon: BookUp,
            color: 'text-slate-600',
            bg: 'bg-slate-50',
        },
    ]

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Books</h1>
                    <p className="text-slate-500">
                        {isLibrarian
                            ? 'Manage your library collection and inventory.'
                            : 'Browse and borrow books from our collection.'}
                    </p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.label} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
                        <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', stat.bg, stat.color)}>
                            <stat.icon size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
