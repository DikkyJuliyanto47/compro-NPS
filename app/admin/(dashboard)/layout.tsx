import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/app/components/admin/AdminSidebar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect('/admin/login')
  }

  return (
    <div className="admin-layout">
      <AdminSidebar
        user={{
          name: session.user.name,
          email: session.user.email ?? '',
          role: session.user.role,
        }}
      />
      <main className="admin-main">
        {children}
      </main>
    </div>
  )
}
