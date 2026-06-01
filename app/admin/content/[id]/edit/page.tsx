export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import EditContentForm from './edit-form'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditContentPage({ params }: PageProps) {
  const { id } = await params
  const session = await auth()

  if (!session?.user) {
    return (
      <div className="admin-content">
        <div className="admin-empty-state">
          <p>You must be logged in to edit content.</p>
        </div>
      </div>
    )
  }

  let content
  try {
    content = await prisma.contentSection.findUnique({ where: { id } })
  } catch {
    return (
      <div className="admin-content">
        <div
          style={{
            textAlign: 'center',
            padding: 48,
            background: '#fff',
            borderRadius: 12,
          }}
        >
          <p style={{ color: '#dc2626', fontSize: 15, margin: 0 }}>
            Failed to load content section
          </p>
        </div>
      </div>
    )
  }

  if (!content) {
    notFound()
  }

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Edit Content Section</h1>
          <p className="admin-page-subtitle">
            Editing: {content.title}
          </p>
        </div>
      </div>

      <EditContentForm
        id={content.id}
        initialTitle={content.title}
        initialSlug={content.slug}
        initialDescription={content.description}
        initialFeaturedImage={content.featuredImage ?? ''}
        initialStatus={content.status}
      />
    </div>
  )
}
