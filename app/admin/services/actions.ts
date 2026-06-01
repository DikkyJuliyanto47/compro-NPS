'use server'

import { auth } from '@/auth'
import { prisma } from '@/app/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function createService(data: {
  serviceName: string
  description: string
  icon: string | null
  displayOrder: number
}) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  if (!data.serviceName.trim()) {
    throw new Error('Service name is required')
  }

  await prisma.service.create({ data })
  revalidatePath('/')
}

export async function updateService(
  id: string,
  data: {
    serviceName: string
    description: string
    icon: string | null
    displayOrder: number
  }
) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  if (!data.serviceName.trim()) {
    throw new Error('Service name is required')
  }

  await prisma.service.update({ where: { id }, data })
  revalidatePath('/')
}

export async function deleteService(id: string) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  await prisma.service.delete({ where: { id } })
  revalidatePath('/')
}

export async function moveUp(id: string) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  const services = await prisma.service.findMany({
    orderBy: { displayOrder: 'asc' },
    select: { id: true, displayOrder: true },
  })
  const idx = services.findIndex((s) => s.id === id)
  if (idx <= 0) return

  await prisma.$transaction([
    prisma.service.update({
      where: { id: services[idx].id },
      data: { displayOrder: services[idx - 1].displayOrder },
    }),
    prisma.service.update({
      where: { id: services[idx - 1].id },
      data: { displayOrder: services[idx].displayOrder },
    }),
  ])
  revalidatePath('/')
}

export async function moveDown(id: string) {
  const session = await auth()
  if (!session?.user) throw new Error('Unauthorized')

  const services = await prisma.service.findMany({
    orderBy: { displayOrder: 'asc' },
    select: { id: true, displayOrder: true },
  })
  const idx = services.findIndex((s) => s.id === id)
  if (idx < 0 || idx >= services.length - 1) return

  await prisma.$transaction([
    prisma.service.update({
      where: { id: services[idx].id },
      data: { displayOrder: services[idx + 1].displayOrder },
    }),
    prisma.service.update({
      where: { id: services[idx + 1].id },
      data: { displayOrder: services[idx].displayOrder },
    }),
  ])
  revalidatePath('/')
}
