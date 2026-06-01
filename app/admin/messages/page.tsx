import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { MessagesClient } from './messages-client'

export const dynamic = 'force-dynamic'

export default async function MessagesPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Messages</h1>
          <p className="admin-page-subtitle">
            Manage incoming contact form messages
          </p>
        </div>
      </div>
      <MessagesClient />
    </div>
  )
}
