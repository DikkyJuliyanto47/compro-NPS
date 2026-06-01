import { Suspense } from 'react'
import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'

async function AdminStatsGrid() {
  const [contentCount, imageCount, projectCount, messageCount] =
    await Promise.all([
      prisma.contentSection.count(),
      prisma.galleryImage.count(),
      prisma.project.count(),
      prisma.contactMessage.count(),
    ])

  const stats = [
    { label: 'Content Sections', value: contentCount, icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { label: 'Images', value: imageCount, icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { label: 'Projects', value: projectCount, icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { label: 'Messages', value: messageCount, icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  ]

  return (
    <div className="admin-stats-grid">
      {stats.map((stat) => (
        <div key={stat.label} className="admin-stat-card">
          <div className="admin-stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d={stat.icon} />
            </svg>
          </div>
          <div className="admin-stat-info">
            <span className="admin-stat-value">{stat.value}</span>
            <span className="admin-stat-label">{stat.label}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function StatsFallback() {
  return (
    <div className="admin-stats-grid">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="admin-stat-card">
          <div className="admin-stat-icon" />
          <div className="admin-stat-info">
            <div style={{ width: 40, height: 24, background: '#e2e8f0', borderRadius: 4, marginBottom: 4 }} />
            <div style={{ width: 80, height: 14, background: '#e2e8f0', borderRadius: 4 }} />
          </div>
        </div>
      ))}
    </div>
  )
}

async function RecentMessages() {
  const recentMessages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  if (recentMessages.length === 0) {
    return (
      <div className="admin-empty-state">
        <p>No messages yet</p>
      </div>
    )
  }

  return (
    <div className="admin-message-list">
      {recentMessages.map((msg) => (
        <div key={msg.id} className={`admin-message-item ${!msg.read ? 'admin-message-unread' : ''}`}>
          <div className="admin-message-sender">
            <strong>{msg.name}</strong>
            <span className="admin-message-email">{msg.email}</span>
          </div>
          <p className="admin-message-subject">{msg.subject}</p>
          <span className="admin-message-date">
            {new Date(msg.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      ))}
    </div>
  )
}

function MessagesFallback() {
  return (
    <div className="admin-message-list">
      {[1, 2, 3].map((i) => (
        <div key={i} className="admin-message-item" style={{ height: 52, background: '#f8fafc' }} />
      ))}
    </div>
  )
}

export default async function AdminDashboard() {
  const session = await auth()

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="admin-page-subtitle">
            Welcome back, {session?.user?.name ?? 'Admin'}
          </p>
        </div>
      </div>

      <Suspense fallback={<StatsFallback />}>
        <AdminStatsGrid />
      </Suspense>

      <div className="admin-section">
        <h2 className="admin-section-title">Quick Actions</h2>
        <div className="admin-quick-actions">
          <a href="/admin/content/new" className="admin-action-card">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Content</span>
          </a>
          <a href="/admin/images" className="admin-action-card">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Upload Images</span>
          </a>
          <a href="/admin/projects/new" className="admin-action-card">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span>Create Project</span>
          </a>
          <a href="/admin/messages" className="admin-action-card">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>View Messages</span>
          </a>
        </div>
      </div>

      <div className="admin-section">
        <h2 className="admin-section-title">Recent Messages</h2>
        <Suspense fallback={<MessagesFallback />}>
          <RecentMessages />
        </Suspense>
      </div>
    </div>
  )
}
