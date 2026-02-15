import { Outlet } from 'react-router-dom'

import { Sidebar } from './Sidebar'

export function DashboardLayout() {
    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 font-sans text-slate-900">
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-4 md:ml-64 md:p-8">
                <div className="mx-auto max-w-7xl">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}
