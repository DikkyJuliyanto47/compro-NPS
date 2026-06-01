'use server'

import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { revalidatePath } from 'next/cache'
import type { ContactMessage } from '@/app/lib/types'

export async function getMessages(search?: string): Promise<ContactMessage[]> {
  const session = await auth()
  if (!session?.user) return []

  const where: Record<string, unknown> = {}
  if (search?.trim()) {
    const q = search.trim()
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { subject: { contains: q, mode: 'insensitive' } },
    ]
  }

  return prisma.contactMessage.findMany({
    where: where as any,
    orderBy: { createdAt: 'desc' },
  })
}

export async function toggleRead(id: string, currentRead: boolean) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  await prisma.contactMessage.update({
    where: { id },
    data: { read: !currentRead },
  })

  revalidatePath('/')
}

export async function deleteMessage(id: string) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  await prisma.contactMessage.delete({ where: { id } })
  revalidatePath('/')
}
