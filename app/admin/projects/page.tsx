export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import Link from 'next/link'
import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { revalidatePath } from 'next/cache'
import DeleteButton from './DeleteButton'
import type { ContentStatus } from '@/app/lib/types'

// ─── Types ───────────────────────────────────────────────────

interface SearchParams {
  sort?: string
  dir?: string
  category?: string
}

// ─── Table Component ─────────────────────────────────────────

async function ProjectsTable({ searchParams }: { searchParams: SearchParams }) {
  const session = await auth()
  const isEditor = session?.user?.role === 'EDITOR'
  const sort = searchParams.sort === 'completionYear' ? 'completionYear' : 'createdAt'
  const dir = searchParams.dir === 'asc' ? 'asc' : 'desc'
  const categoryFilter = searchParams.category?.trim() || ''

  const where = categoryFilter ? { projectCategory: categoryFilter } : {}

  const [projects, categories] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy: { [sort]: dir },
    }),
    prisma.project.findMany({
      select: { projectCategory: true },
      where: { projectCategory: { not: null } },
      distinct: ['projectCategory'],
    }),
  ])

  const uniqueCategories = [...new Set(categories.map((c) => c.projectCategory).filter(Boolean))] as string[]

  function getSortUrl(column: string) {
    const params = new URLSearchParams()
    if (categoryFilter) params.set('category', categoryFilter)
    if (sort === column && dir === 'desc') {
      params.set('sort', column)
      params.set('dir', 'asc')
    } else {
      params.set('sort', column)
      params.set('dir', 'desc')
    }
    return `/admin/projects?${params.toString()}`
  }

  function getFilterUrl(category: string) {
    const params = new URLSearchParams()
    if (category) {
      params.set('category', category)
    }
    if (sort !== 'createdAt') params.set('sort', sort)
    if (dir !== 'desc') params.set('dir', dir)
    const qs = params.toString()
    return `/admin/projects${qs ? `?${qs}` : ''}`
  }

  const sortIndicator = (column: string) => {
    if (sort !== column) return ''
    return dir === 'asc' ? ' ▲' : ' ▼'
  }

  return (
    <>
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <span className="text-sm font-medium text-gray-600">Filter by category:</span>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/projects"
            className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
              !categoryFilter
                ? 'bg-[#00A651] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </Link>
          {uniqueCategories.map((cat) => (
            <Link
              key={cat}
              href={getFilterUrl(cat)}
              className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#00A651] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

      {/* Table */}
      {projects.length === 0 ? (
        <div className="admin-empty-state">
          <p>{categoryFilter ? 'No projects found in this category.' : 'No projects yet. Create your first project!'}</p>
          {!categoryFilter && (
            <Link
              href="/admin/projects/new"
              className="inline-block mt-4 px-4 py-2 bg-[#00A651] text-white text-sm font-medium rounded-lg hover:bg-[#009247] transition-colors"
            >
              Create Project
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    Project Name
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    Client
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    Category
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    Status
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    <Link
                      href={getSortUrl('completionYear')}
                      className="hover:text-gray-700 transition-colors"
                    >
                      Year{sortIndicator('completionYear')}
                    </Link>
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/admin/projects/${project.id}/edit`}
                        className="text-sm font-medium text-[#0A2A66] hover:text-[#00A651] transition-colors"
                      >
                        {project.projectName}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-600">
                      {project.clientName || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      {project.projectCategory ? (
                        <span className="inline-block px-2.5 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                          {project.projectCategory}
                        </span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full ${
                          project.status === 'PUBLISHED'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-yellow-50 text-yellow-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            project.status === 'PUBLISHED' ? 'bg-green-500' : 'bg-yellow-500'
                          }`}
                        />
                        {project.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-600">
                      {project.completionYear ?? <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {/* Publish/Unpublish Toggle */}
                        {!isEditor && (
                          <form
                            action={async () => {
                              'use server'
                              const session = await auth()
                              if (!session?.user || session.user.role === 'EDITOR') {
                                throw new Error('Forbidden')
                              }
                              const newStatus: ContentStatus = project.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'
                              await prisma.project.update({
                                where: { id: project.id },
                                data: { status: newStatus },
                              })
                              revalidatePath('/')
                            }}
                          >
                            <button
                              type="submit"
                              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                                project.status === 'PUBLISHED'
                                  ? 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                                  : 'bg-green-50 text-green-700 hover:bg-green-100'
                              }`}
                            >
                              {project.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                            </button>
                          </form>
                        )}

                        {/* Edit */}
                        <Link
                          href={`/admin/projects/${project.id}/edit`}
                          className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          Edit
                        </Link>

                        {/* Delete */}
                        {!isEditor && (
                          <DeleteButton
                            onDelete={async () => {
                              'use server'
                              const session = await auth()
                              if (!session?.user || session.user.role === 'EDITOR') {
                                throw new Error('Forbidden')
                              }
                              await prisma.project.delete({ where: { id: project.id } })
                              revalidatePath('/')
                            }}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}

function TableFallback() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-8 text-center text-sm text-gray-400">Loading projects...</div>
    </div>
  )
}

// ─── Page Component ─────────────────────────────────────────

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1>Projects</h1>
            <p className="admin-page-subtitle">Manage your portfolio projects</p>
          </div>
          <Link
            href="/admin/projects/new"
            className="px-4 py-2.5 bg-[#00A651] text-white text-sm font-medium rounded-lg hover:bg-[#009247] transition-colors inline-flex items-center gap-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 4v16m8-8H4" />
            </svg>
            New Project
          </Link>
        </div>
      </div>

      <Suspense fallback={<TableFallback />}>
        <ProjectsTable searchParams={params} />
      </Suspense>
    </div>
  )
}
