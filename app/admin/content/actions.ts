'use server'

import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
}

export async function createContent(formData: FormData) {
  const session = await auth()
  if (!session?.user) throw new Error('Not authenticated')

  const title = formData.get('title') as string
  const rawSlug = (formData.get('slug') as string) || ''
  const description = formData.get('description') as string
  const featuredImage = (formData.get('featuredImage') as string) || null
  const status = (formData.get('status') as string) || 'DRAFT'
  const slug = rawSlug || slugify(title)

  if (!title || !slug || !description) {
    throw new Error('Title, slug, and description are required')
  }

  await prisma.contentSection.create({
    data: { title, slug, description, featuredImage, status: status as any },
  })

  revalidatePath('/')
  redirect('/admin/content')
}

export async function updateContent(formData: FormData) {
  const session = await auth()
  if (!session?.user) throw new Error('Not authenticated')

  const id = formData.get('id') as string
  const title = formData.get('title') as string
  const rawSlug = (formData.get('slug') as string) || ''
  const description = formData.get('description') as string
  const featuredImage = (formData.get('featuredImage') as string) || null
  const status = (formData.get('status') as string) || 'DRAFT'
  const slug = rawSlug || slugify(title)

  if (!id || !title || !slug || !description) {
    throw new Error('All required fields must be provided')
  }

  await prisma.contentSection.update({
    where: { id },
    data: { title, slug, description, featuredImage, status: status as any },
  })

  revalidatePath('/')
  redirect('/admin/content')
}

export async function toggleContentStatus(formData: FormData) {
  const session = await auth()
  if (!session?.user || session.user.role === 'EDITOR') {
    throw new Error('Not authorized')
  }

  const id = formData.get('id') as string
  const currentStatus = formData.get('currentStatus') as string
  const newStatus = currentStatus === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED'

  await prisma.contentSection.update({
    where: { id },
    data: { status: newStatus as any },
  })

  revalidatePath('/')
}

export async function deleteContent(formData: FormData) {
  const session = await auth()
  if (!session?.user || session.user.role === 'EDITOR') {
    throw new Error('Not authorized')
  }

  const id = formData.get('id') as string
  await prisma.contentSection.delete({ where: { id } })

  revalidatePath('/')
}
