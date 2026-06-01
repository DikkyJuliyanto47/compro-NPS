export const dynamic = 'force-dynamic'

import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { revalidatePath } from 'next/cache'
import ProjectForm from '../ProjectForm'
import type { ContentStatus } from '@/app/lib/types'

async function createProject(data: {
  projectName: string
  clientName: string
  projectCategory: string
  imageUrl: string
  completionYear: string
  description: string
  status: ContentStatus
}): Promise<{ error?: string }> {
  'use server'

  const session = await auth()
  if (!session?.user) {
    return { error: 'Unauthorized' }
  }

  const year = data.completionYear ? parseInt(data.completionYear, 10) : null

  try {
    await prisma.project.create({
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
    return { error: err instanceof Error ? err.message : 'Failed to create project' }
  }
}

export default function NewProjectPage() {
  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>New Project</h1>
          <p className="admin-page-subtitle">Add a new project to your portfolio</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <ProjectForm
          submitAction={createProject}
          cancelHref="/admin/projects"
        />
      </div>
    </div>
  )
}
