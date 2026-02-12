import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Simple Top Bar */}
            <header className="bg-white border-b shadow-sm">
                <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
                    <h1 className="text-lg font-bold text-gray-900">📞 Agent CRM</h1>
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-500 hidden sm:block">{user.email}</span>
                        <form action="/auth/signout" method="post">
                            <button className="text-xs text-red-500 hover:text-red-700 font-medium">
                                Logout
                            </button>
                        </form>
                    </div>
                </div>
            </header>
            <main className="max-w-2xl mx-auto px-4 py-6">
                {children}
            </main>
        </div>
    )
}
