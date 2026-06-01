import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { Suspense } from 'react'

export const dynamic = 'force-dynamic'

// ── Helpers ──

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ── Server Actions ──

async function updateSeoSetting(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  const metaTitle = formData.get('metaTitle') as string
  const metaDescription = formData.get('metaDescription') as string
  const keywords = formData.get('keywords') as string
  const ogImage = formData.get('ogImage') as string
  const canonicalUrl = formData.get('canonicalUrl') as string

  await prisma.seoSetting.update({
    where: { id },
    data: { metaTitle, metaDescription, keywords, ogImage, canonicalUrl },
  })

  revalidatePath('/')
}

async function createSeoSetting(formData: FormData) {
  'use server'

  const pageSlug = formData.get('pageSlug') as string
  const metaTitle = formData.get('metaTitle') as string
  const metaDescription = formData.get('metaDescription') as string
  const keywords = formData.get('keywords') as string
  const ogImage = formData.get('ogImage') as string
  const canonicalUrl = formData.get('canonicalUrl') as string

  await prisma.seoSetting.create({
    data: { pageSlug, metaTitle, metaDescription, keywords, ogImage, canonicalUrl },
  })

  revalidatePath('/')
}

// ── Access Denied (EDITOR role) ──

function AccessDenied() {
  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>SEO Settings</h1>
          <p className="admin-page-subtitle">Search Engine Optimization</p>
        </div>
      </div>
      <div className="admin-empty-state">
        <p>You don&apos;t have access to SEO settings.</p>
      </div>
    </div>
  )
}

// ── Empty State ──

function EmptyState() {
  return (
    <div className="admin-empty-state" style={{ marginTop: 24 }}>
      <p>No SEO settings found. Create your first setting below.</p>
    </div>
  )
}

// ── Loading Skeleton ──

function TableSkeleton() {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        overflow: 'hidden',
        marginTop: 24,
      }}
    >
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            gap: 24,
            alignItems: 'center',
          }}
        >
          <span
            style={{
              width: 16,
              height: 16,
              background: '#e2e8f0',
              borderRadius: 4,
              display: 'inline-block',
            }}
          />
          <span
            style={{
              width: '18%',
              height: 16,
              background: '#e2e8f0',
              borderRadius: 4,
              display: 'inline-block',
            }}
          />
          <span
            style={{
              flex: 1,
              height: 16,
              background: '#e2e8f0',
              borderRadius: 4,
              display: 'inline-block',
            }}
          />
          <span
            style={{
              width: 140,
              height: 16,
              background: '#e2e8f0',
              borderRadius: 4,
              display: 'inline-block',
            }}
          />
        </div>
      ))}
    </div>
  )
}

// ── Search Result Preview Card ──

function SearchPreview({
  metaTitle,
  metaDescription,
  canonicalUrl,
}: {
  metaTitle: string | null
  metaDescription: string | null
  canonicalUrl: string | null
}) {
  const title = metaTitle?.trim() || 'No title set'
  const description = metaDescription?.trim() || 'No description set'
  const url = canonicalUrl?.trim() || 'No canonical URL'

  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: 16,
        maxWidth: 600,
      }}
    >
      <p
        style={{
          fontSize: 11,
          color: '#94a3b8',
          margin: '0 0 10px',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        Search Result Preview
      </p>
      <div>
        <div
          style={{
            color: '#1a0dab',
            fontSize: 20,
            fontWeight: 400,
            lineHeight: 1.3,
            marginBottom: 2,
            wordBreak: 'break-word',
            textDecoration: 'underline',
            cursor: 'pointer',
          }}
        >
          {title}
        </div>
        <div
          style={{
            color: '#006621',
            fontSize: 14,
            lineHeight: 1.5,
            marginBottom: 4,
            wordBreak: 'break-all',
          }}
        >
          {url}
        </div>
        <div
          style={{
            color: '#545454',
            fontSize: 13,
            lineHeight: 1.58,
            wordBreak: 'break-word',
          }}
        >
          {description}
        </div>
      </div>
    </div>
  )
}

// ── Inline Edit Form ──

function SeoEditForm({
  record,
}: {
  record: {
    id: string
    pageSlug: string
    metaTitle: string | null
    metaDescription: string | null
    keywords: string | null
    ogImage: string | null
    canonicalUrl: string | null
  }
}) {
  return (
    <form action={updateSeoSetting}>
      <input type="hidden" name="id" value={record.id} />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
          }}
        >
          <div className="admin-login-field">
            <label htmlFor={`mt-${record.id}`}>Meta Title</label>
            <input
              id={`mt-${record.id}`}
              name="metaTitle"
              type="text"
              defaultValue={record.metaTitle ?? ''}
              placeholder="Page title for search results"
            />
          </div>
          <div className="admin-login-field">
            <label htmlFor={`kw-${record.id}`}>Keywords</label>
            <input
              id={`kw-${record.id}`}
              name="keywords"
              type="text"
              defaultValue={record.keywords ?? ''}
              placeholder="Comma-separated keywords"
            />
          </div>
        </div>

        <div className="admin-login-field">
          <label htmlFor={`md-${record.id}`}>Meta Description</label>
          <textarea
            id={`md-${record.id}`}
            name="metaDescription"
            defaultValue={record.metaDescription ?? ''}
            placeholder="Brief description for search results"
            rows={3}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 14,
              fontFamily: 'inherit',
              color: '#1e293b',
              outline: 'none',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
          }}
        >
          <div className="admin-login-field">
            <label htmlFor={`og-${record.id}`}>OG Image URL</label>
            <input
              id={`og-${record.id}`}
              name="ogImage"
              type="url"
              defaultValue={record.ogImage ?? ''}
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div className="admin-login-field">
            <label htmlFor={`cu-${record.id}`}>Canonical URL</label>
            <input
              id={`cu-${record.id}`}
              name="canonicalUrl"
              type="url"
              defaultValue={record.canonicalUrl ?? ''}
              placeholder="https://example.com/page"
            />
          </div>
        </div>

        <SearchPreview
          metaTitle={record.metaTitle}
          metaDescription={record.metaDescription}
          canonicalUrl={record.canonicalUrl}
        />

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            type="submit"
            style={{
              padding: '10px 24px',
              background: '#00A651',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </form>
  )
}

// ── Table Row ──

function SeoRow({
  record,
}: {
  record: {
    id: string
    pageSlug: string
    metaTitle: string | null
    metaDescription: string | null
    keywords: string | null
    ogImage: string | null
    canonicalUrl: string | null
    updatedAt: Date
  }
}) {
  const previewTitle = record.metaTitle
    ? record.metaTitle.length > 60
      ? record.metaTitle.slice(0, 57) + '...'
      : record.metaTitle
    : '—'

  return (
    <details
      style={{
        borderBottom: '1px solid #f1f5f9',
      }}
    >
      <summary
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '16px 24px',
          cursor: 'pointer',
          listStyle: 'none',
          background: '#fff',
          transition: 'background 0.15s',
          userSelect: 'none',
        }}
      >
        <span
          style={{
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#94a3b8',
            fontSize: 10,
            flexShrink: 0,
          }}
        >
          ▶
        </span>

        <div
          style={{
            flex: '0 0 20%',
            fontWeight: 500,
            color: '#0A2A66',
            fontSize: 14,
            fontFamily: 'monospace',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          /{record.pageSlug}
        </div>

        <div
          style={{
            flex: 1,
            fontSize: 13,
            color: '#475569',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {previewTitle}
        </div>

        <div
          style={{
            flex: '0 0 140px',
            fontSize: 12,
            color: '#94a3b8',
            textAlign: 'right',
          }}
        >
          {formatDate(record.updatedAt)}
        </div>

        <span
          style={{
            fontSize: 11,
            color: '#00A651',
            fontWeight: 500,
            flexShrink: 0,
            marginLeft: 8,
          }}
        >
          Edit
        </span>
      </summary>

      <div
        style={{
          padding: '24px 24px',
          background: '#fafbfc',
          borderTop: '1px solid #e2e8f0',
        }}
      >
        <SeoEditForm record={record} />
      </div>
    </details>
  )
}

// ── New SEO Setting Form ──

function NewSeoForm() {
  return (
    <details
      style={{
        background: '#fff',
        borderRadius: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        overflow: 'hidden',
      }}
    >
      <summary
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '16px 24px',
          cursor: 'pointer',
          listStyle: 'none',
          fontWeight: 600,
          fontSize: 14,
          color: '#0A2A66',
          userSelect: 'none',
        }}
      >
        <span
          style={{
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#00A651',
            color: '#fff',
            borderRadius: 6,
            fontSize: 14,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          +
        </span>
        Add New SEO Setting
      </summary>

      <form action={createSeoSetting}>
        <div
          style={{
            padding: '0 24px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            borderTop: '1px solid #e2e8f0',
            paddingTop: 24,
            background: '#fafbfc',
          }}
        >
          <div className="admin-login-field">
            <label htmlFor="new-pageSlug">Page Slug</label>
            <input
              id="new-pageSlug"
              name="pageSlug"
              type="text"
              required
              placeholder="about, contact, services, ..."
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
            }}
          >
            <div className="admin-login-field">
              <label htmlFor="new-metaTitle">Meta Title</label>
              <input
                id="new-metaTitle"
                name="metaTitle"
                type="text"
                placeholder="Page title for search results"
              />
            </div>
            <div className="admin-login-field">
              <label htmlFor="new-keywords">Keywords</label>
              <input
                id="new-keywords"
                name="keywords"
                type="text"
                placeholder="Comma-separated keywords"
              />
            </div>
          </div>

          <div className="admin-login-field">
            <label htmlFor="new-metaDescription">Meta Description</label>
            <textarea
              id="new-metaDescription"
              name="metaDescription"
              placeholder="Brief description for search results"
              rows={3}
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                fontSize: 14,
                fontFamily: 'inherit',
                color: '#1e293b',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
            }}
          >
            <div className="admin-login-field">
              <label htmlFor="new-ogImage">OG Image URL</label>
              <input
                id="new-ogImage"
                name="ogImage"
                type="url"
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div className="admin-login-field">
              <label htmlFor="new-canonicalUrl">Canonical URL</label>
              <input
                id="new-canonicalUrl"
                name="canonicalUrl"
                type="url"
                placeholder="https://example.com/page"
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button
              type="submit"
              style={{
                padding: '10px 24px',
                background: '#00A651',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Create Setting
            </button>
          </div>
        </div>
      </form>
    </details>
  )
}

// ── Data Table ──

async function SeoTable() {
  let records: Array<{
    id: string
    pageSlug: string
    metaTitle: string | null
    metaDescription: string | null
    keywords: string | null
    ogImage: string | null
    canonicalUrl: string | null
    updatedAt: Date
  }>

  try {
    records = await prisma.seoSetting.findMany({
      orderBy: { pageSlug: 'asc' },
    })
  } catch {
    return (
      <div className="admin-empty-state" style={{ marginTop: 24 }}>
        <p>Failed to load SEO settings. Please try again.</p>
      </div>
    )
  }

  return (
    <div style={{ marginTop: 24 }}>
      <NewSeoForm />

      {records.length === 0 ? (
        <EmptyState />
      ) : (
        <div
          style={{
            background: '#fff',
            borderRadius: 12,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            overflow: 'hidden',
            marginTop: 16,
          }}
        >
          {/* Table header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '12px 24px',
              background: '#f8fafc',
              borderBottom: '1px solid #e2e8f0',
              fontSize: 12,
              fontWeight: 600,
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            <span style={{ width: 20, flexShrink: 0 }} />
            <span style={{ flex: '0 0 20%' }}>Page Slug</span>
            <span style={{ flex: 1 }}>Meta Title</span>
            <span style={{ flex: '0 0 140px', textAlign: 'right' }}>
              Last Updated
            </span>
            <span style={{ width: 40, flexShrink: 0 }} />
          </div>

          {records.map((record) => (
            <SeoRow key={record.id} record={record} />
          ))}
        </div>
      )}
    </div>
  )
}

// ── Main Page ──

export default async function SeoManagementPage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/admin/login')
  }

  if (session.user.role === 'EDITOR') {
    return <AccessDenied />
  }

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>SEO Settings</h1>
          <p className="admin-page-subtitle">
            Manage meta titles, descriptions, and search engine settings for all
            pages
          </p>
        </div>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <SeoTable />
      </Suspense>
    </div>
  )
}
