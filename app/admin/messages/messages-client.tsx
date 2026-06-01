'use client'

import { useState, useEffect, useCallback } from 'react'
import { getMessages, toggleRead, deleteMessage } from './actions'
import type { ContactMessage } from '@/app/lib/types'

/* ─── Helpers ─────────────────────────────────────────────── */

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatRelativeDate(date: Date | string) {
  const d = new Date(date)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function truncate(str: string, max: number) {
  return str.length > max ? str.slice(0, max) + '…' : str
}

/* ─── Loading Skeleton ────────────────────────────────────── */

function MessagesSkeleton() {
  return (
    <div className="messages-container">
      <div className="messages-list-panel">
        <div className="messages-list-header-skeleton" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="messages-list-item-skeleton">
            <div className="skeleton-line skeleton-name" />
            <div className="skeleton-line skeleton-subject" />
            <div className="skeleton-line skeleton-date" />
          </div>
        ))}
      </div>
      <div className="messages-detail-panel">
        <div className="messages-detail-empty">
          <div className="skeleton-block" />
        </div>
      </div>
    </div>
  )
}

/* ─── Empty State ─────────────────────────────────────────── */

function EmptyState({ hasSearch }: { hasSearch: boolean }) {
  return (
    <div className="messages-empty-state">
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
      <h3>{hasSearch ? 'No messages found' : 'No messages yet'}</h3>
      <p>
        {hasSearch
          ? 'Try adjusting your search terms.'
          : 'Messages from the contact form will appear here.'}
      </p>
    </div>
  )
}

/* ─── Error State ─────────────────────────────────────────── */

function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="messages-error-state">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ef4444"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <h3>Failed to load messages</h3>
      <p>{message}</p>
      <button onClick={onRetry} className="admin-btn admin-btn-secondary">
        Try Again
      </button>
    </div>
  )
}

/* ─── Message Detail Panel ────────────────────────────────── */

function MessageDetail({
  message,
  onToggleRead,
  onDelete,
  toggling,
  deleting,
  onBack,
}: {
  message: ContactMessage
  onToggleRead: (id: string, read: boolean) => void
  onDelete: (id: string) => void
  toggling: boolean
  deleting: boolean
  onBack?: () => void
}) {
  return (
    <div className="messages-detail">
      {/* Mobile back button */}
      {onBack && (
        <button className="messages-detail-back" onClick={onBack}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to list
        </button>
      )}

      <div className="messages-detail-header">
        <h2 className="messages-detail-subject">
          {message.subject || 'No subject'}
        </h2>
        <div className="messages-detail-meta">
          <span className="messages-detail-date">
            {formatDate(message.createdAt)}
          </span>
          <span
            className={`messages-detail-status ${message.read ? '' : 'messages-detail-status-unread'}`}
          >
            {message.read ? 'Read' : 'Unread'}
          </span>
        </div>
      </div>

      <div className="messages-detail-sender">
        <div className="messages-detail-avatar">
          {message.name.charAt(0).toUpperCase()}
        </div>
        <div className="messages-detail-sender-info">
          <span className="messages-detail-name">{message.name}</span>
          <a href={`mailto:${message.email}`} className="messages-detail-email">
            {message.email}
          </a>
          {message.company && (
            <span className="messages-detail-company">{message.company}</span>
          )}
        </div>
      </div>

      <div className="messages-detail-body">
        <p>{message.message}</p>
      </div>

      <div className="messages-detail-actions">
        <button
          onClick={() => onToggleRead(message.id, message.read)}
          disabled={toggling}
          className={`admin-btn ${message.read ? 'admin-btn-ghost' : 'admin-btn-secondary'}`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {message.read ? (
              <>
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </>
            ) : (
              <>
                <path d="M22 12s-4 8-11 8-11-8-11-8 4-8 11-8 11 8 11 8z" />
                <circle cx="12" cy="12" r="3" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </>
            )}
          </svg>
          {message.read ? 'Mark as unread' : 'Mark as read'}
        </button>

        <button
          onClick={() => onDelete(message.id)}
          disabled={deleting}
          className="admin-btn admin-btn-danger"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
          Delete
        </button>
      </div>
    </div>
  )
}

/* ─── Message List Item ───────────────────────────────────── */

function MessageListItem({
  message,
  isSelected,
  onClick,
}: {
  message: ContactMessage
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <button
      className={`messages-list-item ${isSelected ? 'messages-list-item-active' : ''} ${!message.read ? 'messages-list-item-unread' : ''}`}
      onClick={onClick}
    >
      <div className="messages-list-item-top">
        <div className="messages-list-item-left">
          {!message.read && <span className="messages-unread-dot" />}
          <span className="messages-list-item-name">{message.name}</span>
        </div>
        <span className="messages-list-item-date">
          {formatRelativeDate(message.createdAt)}
        </span>
      </div>
      <div className="messages-list-item-subject">
        {message.subject || <em>No subject</em>}
      </div>
      <div className="messages-list-item-preview">
        {truncate(message.message, 80)}
      </div>
    </button>
  )
}

/* ─── Main Client Component ───────────────────────────────── */

export function MessagesClient() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)

  const selectedMessage = messages.find((m) => m.id === selectedId) ?? null

  // ─── Load messages ───────────────────────────────────────

  const loadMessages = useCallback(async (q: string) => {
    try {
      setLoading(true)
      setError(null)
      const data = await getMessages(q || undefined)
      setMessages(data)
      // Clear selection if the selected message is no longer in the list
      setSelectedId((prev) => (data.find((m) => m.id === prev) ? prev : null))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An unexpected error occurred'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMessages('')
  }, [loadMessages])

  // ─── Search ──────────────────────────────────────────────

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    loadMessages(searchInput)
  }

  function handleSearchClear() {
    setSearchInput('')
    loadMessages('')
  }

  // ─── Select message ─────────────────────────────────────

  function handleSelectMessage(id: string) {
    setSelectedId(id)
    setMobileDetailOpen(true)
  }

  function handleBackToList() {
    setMobileDetailOpen(false)
  }

  // ─── Toggle read ─────────────────────────────────────────

  async function handleToggleRead(id: string, currentRead: boolean) {
    setTogglingId(id)
    try {
      await toggleRead(id, currentRead)
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, read: !m.read } : m))
      )
    } catch {
      loadMessages(searchInput)
    } finally {
      setTogglingId(null)
    }
  }

  // ─── Delete ──────────────────────────────────────────────

  async function handleDelete(id: string) {
    if (
      !window.confirm(
        'Are you sure you want to delete this message? This action cannot be undone.'
      )
    ) {
      return
    }

    setDeletingId(id)
    try {
      await deleteMessage(id)
      setMessages((prev) => prev.filter((m) => m.id !== id))
      if (selectedId === id) {
        setSelectedId(null)
        setMobileDetailOpen(false)
      }
    } catch {
      loadMessages(searchInput)
    } finally {
      setDeletingId(null)
    }
  }

  // ─── Render ──────────────────────────────────────────────

  const hasSearch = searchInput.trim().length > 0

  return (
    <>
      {/* ─── Search Bar ──────────────────────────────────── */}
      <form onSubmit={handleSearchSubmit} className="messages-search-bar">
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
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, or subject..."
            className="admin-search-input"
          />
        </div>
        <button type="submit" className="admin-btn admin-btn-secondary">
          Search
        </button>
        {hasSearch && (
          <button
            type="button"
            onClick={handleSearchClear}
            className="admin-btn admin-btn-ghost"
          >
            Clear
          </button>
        )}
      </form>

      {/* ─── Content ─────────────────────────────────────── */}
      {error ? (
        <ErrorState message={error} onRetry={() => loadMessages(searchInput)} />
      ) : loading && messages.length === 0 ? (
        <MessagesSkeleton />
      ) : (
        <div className="messages-container">
          {/* ─── List Panel ──────────────────────────────── */}
          <div
            className={`messages-list-panel ${
              mobileDetailOpen ? 'messages-list-panel-hidden-mobile' : ''
            }`}
          >
            {messages.length === 0 ? (
              <EmptyState hasSearch={hasSearch} />
            ) : (
              <>
                <div className="messages-list-count">
                  {messages.length}{' '}
                  {messages.length === 1 ? 'message' : 'messages'}
                </div>
                <div className="messages-list-scroll">
                  {messages.map((message) => (
                    <MessageListItem
                      key={message.id}
                      message={message}
                      isSelected={message.id === selectedId}
                      onClick={() => handleSelectMessage(message.id)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* ─── Detail Panel ────────────────────────────── */}
          <div
            className={`messages-detail-panel ${
              !mobileDetailOpen ? 'messages-detail-panel-hidden-mobile' : ''
            }`}
          >
            {selectedMessage ? (
              <MessageDetail
                message={selectedMessage}
                onToggleRead={handleToggleRead}
                onDelete={handleDelete}
                toggling={togglingId === selectedMessage.id}
                deleting={deletingId === selectedMessage.id}
                onBack={handleBackToList}
              />
            ) : (
              <div className="messages-detail-empty">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <p>Select a message to read</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          Styles
         ══════════════════════════════════════════════════════ */}
      <style>{`
        /* ── Search Bar ────────────────────────────────────── */
        .messages-search-bar {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        /* ── Container ─────────────────────────────────────── */
        .messages-container {
          display: flex;
          gap: 0;
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
          overflow: hidden;
          min-height: 560px;
          border: 1px solid #f1f5f9;
        }

        /* ── List Panel ────────────────────────────────────── */
        .messages-list-panel {
          width: 360px;
          min-width: 360px;
          border-right: 1px solid #f1f5f9;
          display: flex;
          flex-direction: column;
          background: #fafbfc;
        }

        .messages-list-count {
          padding: 14px 16px;
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #f1f5f9;
          background: #fff;
        }

        .messages-list-scroll {
          flex: 1;
          overflow-y: auto;
        }

        /* ── List Item ─────────────────────────────────────── */
        .messages-list-item {
          width: 100%;
          display: block;
          text-align: left;
          padding: 14px 16px;
          border: none;
          border-bottom: 1px solid #f1f5f9;
          background: transparent;
          cursor: pointer;
          transition: background 0.12s;
          font-family: inherit;
        }

        .messages-list-item:hover {
          background: #f1f5f9;
        }

        .messages-list-item-active {
          background: #eef6ff !important;
          border-left: 3px solid #0A2A66;
          padding-left: 13px;
        }

        .messages-list-item-unread {
          background: #fff;
        }

        .messages-list-item-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .messages-list-item-left {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }

        .messages-unread-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #00A651;
          flex-shrink: 0;
        }

        .messages-list-item-name {
          font-size: 14px;
          font-weight: 600;
          color: #0A2A66;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .messages-list-item-unread .messages-list-item-name {
          color: #0A2A66;
        }

        .messages-list-item-date {
          font-size: 12px;
          color: #94a3b8;
          white-space: nowrap;
          flex-shrink: 0;
          margin-left: 8px;
        }

        .messages-list-item-subject {
          font-size: 13px;
          font-weight: 500;
          color: #334155;
          margin-bottom: 3px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding-left: 16px;
        }

        .messages-list-item-subject em {
          color: #94a3b8;
          font-style: italic;
        }

        .messages-list-item-preview {
          font-size: 12px;
          color: #94a3b8;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding-left: 16px;
        }

        /* ── Detail Panel ──────────────────────────────────── */
        .messages-detail-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: #fff;
          min-width: 0;
        }

        .messages-detail-empty {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          color: #94a3b8;
          font-size: 14px;
        }

        .messages-detail {
          padding: 28px 32px;
          overflow-y: auto;
          flex: 1;
        }

        .messages-detail-back {
          display: none;
          align-items: center;
          gap: 4px;
          padding: 8px 0;
          margin-bottom: 12px;
          border: none;
          background: none;
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          color: #0A2A66;
          font-family: inherit;
        }

        .messages-detail-back:hover {
          color: #00A651;
        }

        .messages-detail-header {
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid #f1f5f9;
        }

        .messages-detail-subject {
          font-size: 22px;
          font-weight: 700;
          color: #0A2A66;
          margin: 0 0 8px 0;
          line-height: 1.3;
        }

        .messages-detail-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .messages-detail-date {
          font-size: 13px;
          color: #64748b;
        }

        .messages-detail-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: 20px;
          background: #f1f5f9;
          color: #64748b;
        }

        .messages-detail-status-unread {
          background: rgba(0, 166, 81, 0.1);
          color: #00A651;
        }

        .messages-detail-status-unread::before {
          content: '';
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #00A651;
        }

        .messages-detail-sender {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 24px;
          padding: 16px;
          background: #f8fafc;
          border-radius: 10px;
        }

        .messages-detail-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #0A2A66;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .messages-detail-sender-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .messages-detail-name {
          font-size: 16px;
          font-weight: 600;
          color: #1e293b;
        }

        .messages-detail-email {
          font-size: 14px;
          color: #00A651;
          text-decoration: none;
        }

        .messages-detail-email:hover {
          text-decoration: underline;
        }

        .messages-detail-company {
          font-size: 13px;
          color: #64748b;
        }

        .messages-detail-body {
          margin-bottom: 28px;
          padding: 20px;
          background: #fafbfc;
          border-radius: 10px;
          border: 1px solid #f1f5f9;
          line-height: 1.7;
          font-size: 14px;
          color: #334155;
          white-space: pre-wrap;
          word-break: break-word;
        }

        .messages-detail-body p {
          margin: 0;
        }

        .messages-detail-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          padding-top: 20px;
          border-top: 1px solid #f1f5f9;
        }

        /* ── Empty / Error States ───────────────────────────── */
        .messages-empty-state {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 48px 24px;
          text-align: center;
        }

        .messages-empty-state h3 {
          font-size: 16px;
          font-weight: 600;
          color: #64748b;
          margin: 0;
        }

        .messages-empty-state p {
          font-size: 13px;
          color: #94a3b8;
          margin: 0;
        }

        .messages-error-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 48px;
          text-align: center;
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }

        .messages-error-state h3 {
          font-size: 16px;
          font-weight: 600;
          color: #dc2626;
          margin: 0;
        }

        .messages-error-state p {
          font-size: 13px;
          color: #94a3b8;
          margin: 0;
        }

        /* ── Skeletons ──────────────────────────────────────── */
        .messages-list-header-skeleton {
          height: 48px;
          background: #f8fafc;
          border-bottom: 1px solid #f1f5f9;
        }

        .messages-list-item-skeleton {
          padding: 16px;
          border-bottom: 1px solid #f1f5f9;
        }

        .skeleton-line {
          height: 12px;
          background: #e2e8f0;
          border-radius: 6px;
          margin-bottom: 8px;
          animation: skeleton-pulse 1.5s ease-in-out infinite;
        }

        .skeleton-name {
          width: 120px;
        }

        .skeleton-subject {
          width: 200px;
        }

        .skeleton-date {
          width: 80px;
          margin-bottom: 0;
        }

        .skeleton-block {
          width: 200px;
          height: 200px;
          background: #e2e8f0;
          border-radius: 12px;
          animation: skeleton-pulse 1.5s ease-in-out infinite;
        }

        @keyframes skeleton-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        /* ── Mobile Responsive ──────────────────────────────── */
        @media (max-width: 768px) {
          .messages-container {
            flex-direction: column;
            min-height: auto;
          }

          .messages-list-panel {
            width: 100%;
            min-width: 0;
            border-right: none;
            border-bottom: 1px solid #f1f5f9;
          }

          .messages-list-panel-hidden-mobile {
            display: none;
          }

          .messages-detail-panel {
            width: 100%;
          }

          .messages-detail-panel-hidden-mobile {
            display: none;
          }

          .messages-detail {
            padding: 20px 16px;
          }

          .messages-detail-back {
            display: inline-flex;
          }

          .messages-detail-subject {
            font-size: 18px;
          }
        }

        @media (min-width: 769px) {
          .messages-list-panel-hidden-mobile {
            display: flex !important;
          }

          .messages-detail-panel-hidden-mobile {
            display: flex !important;
          }
        }
      `}</style>
    </>
  )
}
