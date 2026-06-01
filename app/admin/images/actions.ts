'use server'

import { prisma } from '@/app/lib/prisma'
import { revalidatePath } from 'next/cache'
import { unlink } from 'fs/promises'
import path from 'path'

export async function getImages() {
  return prisma.galleryImage.findMany({
    orderBy: { createdAt: 'desc' },
  })
}

export async function updateImage(
  id: string,
  data: { title?: string; description?: string; altText?: string }
) {
  await prisma.galleryImage.update({
    where: { id },
    data,
  })
  revalidatePath('/')
}

export async function deleteImage(id: string, imageUrl: string) {
  // Delete physical file from disk
  try {
    const filePath = path.join(process.cwd(), 'public', imageUrl)
    await unlink(filePath)
  } catch (e) {
    console.error('Failed to delete image file from disk:', e)
    // Continue even if file deletion fails — DB record should still be removed
  }

  // Delete database record
  await prisma.galleryImage.delete({ where: { id } })
  revalidatePath('/')
}
