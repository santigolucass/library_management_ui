import { BookOpen, Home, Library, LogOut } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'

import { logout as logoutApi } from '../../features/auth/authApi'
import { useAuth } from '../../features/auth/AuthContext'
import { cn } from '../../lib/utils'

export function Sidebar() {
    const { user, token, logout: clearLocalSession } = useAuth()
    const [isSigningOut, setIsSigningOut] = useState(false)

    const links = [
        { to: '/dashboard', icon: Home, label: 'Overview' },
        { to: '/books', icon: BookOpen, label: 'Books' },
        { to: '/borrowings', icon: Library, label: 'Borrowings' },
    ]

    async function handleSignOut() {
        setIsSigningOut(true)
        try {
            if (token) {
                await logoutApi(token)
            }
        } catch {
            // Local sign-out still runs when remote revocation fails.
        } finally {
            clearLocalSession()
            setIsSigningOut(false)
        }
    }

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 border-r border-slate-200 bg-white">
            <div className="flex h-full flex-col">
                <div className="flex h-16 items-center border-b border-slate-200 px-6">
                    <span className="text-lg font-bold text-blue-600">LibraryOS</span>
                </div>

                <nav className="flex-1 space-y-1 p-4">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) =>
                                cn(
                                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                    isActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                )
                            }
                        >
                            <link.icon size={18} />
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="border-t border-slate-200 p-4">
                    <div className="mb-4 flex items-center gap-3 px-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                            <span className="text-sm font-semibold">
                                {user?.email?.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="truncate text-sm font-medium text-slate-900" title={user?.email}>
                                {user?.email}
                            </span>
                            <span className="text-xs text-slate-500 capitalize">{user?.role}</span>
                        </div>
                    </div>
                    <button
                        onClick={handleSignOut}
                        disabled={isSigningOut}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                        <LogOut size={18} />
                        {isSigningOut ? 'Signing out...' : 'Sign out'}
                    </button>
                </div>
            </div>
        </aside>
    )
}
