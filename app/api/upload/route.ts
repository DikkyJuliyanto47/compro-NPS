import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { prisma } from '@/app/lib/prisma'

const ALLOWED_TYPES = ['.jpg', '.jpeg', '.png', '.webp']
const MAX_SIZE = 10 * 1024 * 1024 // 10MB
const UPLOAD_DIR = 'public/uploads'

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const ext = path.extname(file.name).toLowerCase()
    if (!ALLOWED_TYPES.includes(ext)) {
      return NextResponse.json(
        { error: `Invalid file type. Allowed: ${ALLOWED_TYPES.join(', ')}` },
        { status: 400 }
      )
    }

    // Validate file size
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 10MB.' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .toLowerCase()
    const filename = `${timestamp}-${safeName}`
    const filepath = path.join(UPLOAD_DIR, filename)

    // Ensure upload directory exists
    await mkdir(UPLOAD_DIR, { recursive: true })

    // Write file
    const bytes = await file.arrayBuffer()
    await writeFile(filepath, Buffer.from(bytes))

    // Create DB record
    const imageUrl = `/uploads/${filename}`
    const galleryImage = await prisma.galleryImage.create({
      data: {
        imageUrl,
        title: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
      },
    })

    return NextResponse.json({
      success: true,
      image: galleryImage,
    })
  } catch (err) {
    console.error('Upload error:', err)
    return NextResponse.json(
      { error: 'Upload failed. Please try again.' },
      { status: 500 }
    )
  }
}
