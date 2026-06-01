export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { toggleContentStatus, deleteContent } from './actions'
import { DeleteButton } from './delete-button'

interface PageProps {
  searchParams: Promise<{ q?: string; status?: string }>
}

// ── Skeleton ─────────────────────────────────────────────────

function TableSkeleton() {
  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Slug</th>
            <th>Status</th>
            <th>Last Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3].map((i) => (
            <tr key={i}>
              {[1, 2, 3, 4, 5].map((j) => (
                <td key={j}>
                  <div
                    style={{
                      height: 16,
                      width: j === 1 ? 160 : 100,
                      background: '#e2e8f0',
                      borderRadius: 4,
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Empty State ──────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="admin-empty-state">
      <p>No content sections yet.</p>
      <Link href="/admin/content/new" className="admin-btn admin-btn-primary" style={{ marginTop: 16, display: 'inline-block' }}>
        Create your first content section
      </Link>
    </div>
  )
}

// ── Error State ──────────────────────────────────────────────

function ErrorState({ message }: { message: string }) {
  return (
    <div style={{ textAlign: 'center', padding: 48, background: '#fff', borderRadius: 12 }}>
      <p style={{ color: '#dc2626', fontSize: 15, margin: '0 0 8px' }}>Failed to load content sections</p>
      <p style={{ color: '#94a3b8', fontSize: 13, margin: 0 }}>{message}</p>
    </div>
  )
}

// ── Content Table ────────────────────────────────────────────

async function ContentTable({ searchParams }: PageProps) {
  try {
    const params = await searchParams
    const session = await auth()
    const canManage = session?.user?.role !== 'EDITOR'

    const where: Record<string, unknown> = {}

    if (params.q) {
      where.title = { contains: params.q, mode: 'insensitive' }
    }
    if (params.status === 'DRAFT' || params.status === 'PUBLISHED') {
      where.status = params.status
    }

    const contents = await prisma.contentSection.findMany({
      where: where as any,
      orderBy: { updatedAt: 'desc' },
    })

    if (contents.length === 0) {
      return <EmptyState />
    }

    return (
      <div className="admin-table-container">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contents.map((content) => (
                <tr key={content.id}>
                  <td className="admin-table-cell-title">{content.title}</td>
                  <td>
                    <code className="admin-code">{content.slug}</code>
                  </td>
                  <td>
                    <span
                      className={`admin-badge ${
                        content.status === 'PUBLISHED'
                          ? 'admin-badge-success'
                          : 'admin-badge-muted'
                      }`}
                    >
                      {content.status}
                    </span>
                  </td>
                  <td className="admin-table-cell-date">
                    {new Date(content.updatedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td>
                    <div className="admin-table-actions">
                      <Link
                        href={`/admin/content/${content.id}/edit`}
                        className="admin-btn admin-btn-ghost"
                      >
                        Edit
                      </Link>
                      {canManage && (
                        <>
                          <form action={toggleContentStatus} style={{ display: 'inline' }}>
                            <input type="hidden" name="id" value={content.id} />
                            <input
                              type="hidden"
                              name="currentStatus"
                              value={content.status}
                            />
                            <button
                              type="submit"
                              className="admin-btn admin-btn-ghost"
                            >
                              {content.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                            </button>
                          </form>
                          <DeleteButton deleteAction={deleteContent} id={content.id} />
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'An unexpected error occurred'
    return <ErrorState message={message} />
  }
}

// ── Search / Filter Toolbar ──────────────────────────────────

function SearchFilterBar({ q, status }: { q?: string; status?: string }) {
  return (
    <form method="GET" action="/admin/content" className="admin-search-bar">
      <div className="admin-search-input-wrapper">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="admin-search-icon"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="text"
          name="q"
          defaultValue={q || ''}
          placeholder="Search by title..."
          className="admin-search-input"
        />
      </div>
      <select name="status" defaultValue={status || ''} className="admin-select">
        <option value="">All Status</option>
        <option value="DRAFT">Draft</option>
        <option value="PUBLISHED">Published</option>
      </select>
      <button type="submit" className="admin-btn admin-btn-secondary">
        Filter
      </button>
      {(q || status) && (
        <Link href="/admin/content" className="admin-btn admin-btn-ghost">
          Clear
        </Link>
      )}
    </form>
  )
}

// ── Page ─────────────────────────────────────────────────────

export default async function ContentPage({ searchParams }: PageProps) {
  const params = await searchParams

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Content Sections</h1>
            <p className="admin-page-subtitle">
              Manage your website content sections
            </p>
          </div>
          <Link href="/admin/content/new" className="admin-btn admin-btn-primary">
            + New Content
          </Link>
        </div>
      </div>

      <SearchFilterBar q={params.q} status={params.status} />

      <div className="admin-section">
        <Suspense fallback={<TableSkeleton />}>
          <ContentTable searchParams={searchParams} />
        </Suspense>
      </div>

      <style>{`
        .admin-search-bar {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }
        .admin-search-input-wrapper {
          position: relative;
          flex: 1;
          min-width: 200px;
        }
        .admin-search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }
        .admin-search-input {
          width: 100%;
          padding: 9px 12px 9px 36px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          outline: none;
          background: #fff;
          transition: border-color 0.2s;
        }
        .admin-search-input:focus {
          border-color: #00A651;
          box-shadow: 0 0 0 3px rgba(0, 166, 81, 0.1);
        }
        .admin-select {
          padding: 9px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          background: #fff;
          outline: none;
          cursor: pointer;
        }
        .admin-select:focus {
          border-color: #00A651;
        }
        .admin-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 9px 16px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s;
          text-decoration: none;
          line-height: 1;
        }
        .admin-btn-primary {
          background: #00A651;
          color: #fff;
        }
        .admin-btn-primary:hover {
          background: #009247;
        }
        .admin-btn-secondary {
          background: #fff;
          color: #475569;
          border: 1px solid #e2e8f0;
        }
        .admin-btn-secondary:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
        }
        .admin-btn-ghost {
          background: transparent;
          color: #475569;
          padding: 9px 12px;
        }
        .admin-btn-ghost:hover {
          background: #f1f5f9;
          color: #0A2A66;
        }
        .admin-btn-danger {
          background: transparent;
          color: #dc2626;
          padding: 9px 12px;
        }
        .admin-btn-danger:hover {
          background: #fef2f2;
        }
        .admin-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .admin-table-container {
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
          overflow: hidden;
        }
        .admin-table-wrapper {
          overflow-x: auto;
        }
        .admin-table {
          width: 100%;
          border-collapse: collapse;
        }
        .admin-table th {
          text-align: left;
          padding: 12px 16px;
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          background: #f8fafc;
          border-bottom: 1px solid #f1f5f9;
          white-space: nowrap;
        }
        .admin-table td {
          padding: 14px 16px;
          font-size: 14px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .admin-table tr:last-child td {
          border-bottom: none;
        }
        .admin-table tr:hover td {
          background: #f8fafc;
        }
        .admin-table-cell-title {
          font-weight: 500;
          color: #0A2A66;
        }
        .admin-table-cell-date {
          font-size: 13px;
          color: #64748b;
          white-space: nowrap;
        }
        .admin-table-actions {
          display: flex;
          gap: 4px;
          flex-wrap: nowrap;
        }
        .admin-code {
          font-size: 12px;
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 4px;
          color: #475569;
        }
        .admin-badge {
          display: inline-flex;
          align-items: center;
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.3px;
        }
        .admin-badge-success {
          background: rgba(0, 166, 81, 0.1);
          color: #00A651;
        }
        .admin-badge-muted {
          background: #f1f5f9;
          color: #64748b;
        }
      `}</style>
    </div>
  )
}
