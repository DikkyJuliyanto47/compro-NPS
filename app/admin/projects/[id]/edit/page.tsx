export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { revalidatePath } from 'next/cache'
import ProjectForm from '../../ProjectForm'
import type { ContentStatus } from '@/app/lib/types'

// ─── Server Action ──────────────────────────────────────────

async function updateProject(
  id: string,
  data: {
    projectName: string
    clientName: string
    projectCategory: string
    imageUrl: string
    completionYear: string
    description: string
    status: ContentStatus
  },
): Promise<{ error?: string }> {
  'use server'

  const session = await auth()
  if (!session?.user) {
    return { error: 'Unauthorized' }
  }

  const year = data.completionYear ? parseInt(data.completionYear, 10) : null

  try {
    await prisma.project.update({
      where: { id },
      data: {
        projectName: data.projectName,
        description: data.description,
        clientName: data.clientName || null,
        projectCategory: data.projectCategory || null,
        imageUrl: data.imageUrl || null,
        completionYear: year && !isNaN(year) ? year : null,
        status: data.status,
      },
    })

    revalidatePath('/')
    return {}
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to update project' }
  }
}

// ─── Page Component ─────────────────────────────────────────

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project) {
    notFound()
  }

  const submitAction = updateProject.bind(null, id)

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>Edit Project</h1>
          <p className="admin-page-subtitle">
            Updating &ldquo;{project.projectName}&rdquo;
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <ProjectForm
          initialData={{
            projectName: project.projectName,
            clientName: project.clientName ?? '',
            projectCategory: project.projectCategory ?? '',
            imageUrl: project.imageUrl ?? '',
            completionYear: project.completionYear?.toString() ?? '',
            description: project.description,
            status: project.status as ContentStatus,
          }}
          submitAction={submitAction}
          cancelHref="/admin/projects"
        />
      </div>
    </div>
  )
}
