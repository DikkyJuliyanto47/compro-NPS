'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { getImages, updateImage, deleteImage } from './actions'
import type { GalleryImage } from '@/app/lib/types'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import { Label } from '@/app/components/ui/label'
import { Card, CardContent } from '@/app/components/ui/card'
import { Skeleton } from '@/app/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/app/components/ui/dialog'
import {
  Upload,
  X,
  Trash2,
  ImageIcon,
  Save,
  AlertCircle,
  FileUp,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Pencil,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function AdminImagesPage() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)

  // Lightbox state
  const [lightboxImage, setLightboxImage] = useState<GalleryImage | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState(-1)

  // Edit modal state
  const [editOpen, setEditOpen] = useState(false)
  const [editImage, setEditImage] = useState<GalleryImage | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editAltText, setEditAltText] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Delete confirmation state
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<GalleryImage | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // ─── Load images ──────────────────────────────────────────

  const loadImages = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getImages()
      setImages(data as unknown as GalleryImage[])
    } catch {
      setError('Failed to load images. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadImages()
  }, [loadImages])

  // ─── Upload ───────────────────────────────────────────────

  const validateFile = (file: File): string | null => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return 'Only JPG, JPEG, PNG, and WEBP files are allowed.'
    }
    if (file.size > 10 * 1024 * 1024) {
      return 'File is too large. Maximum size is 10MB.'
    }
    return null
  }

  const uploadFile = async (file: File) => {
    const validationError = validateFile(file)
    if (validationError) {
      setUploadError(validationError)
      return
    }

    setUploading(true)
    setUploadError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Upload failed')
      }

      await loadImages()
    } catch (e) {
      setUploadError(
        e instanceof Error ? e.message : 'Upload failed. Please try again.'
      )
    } finally {
      setUploading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      uploadFile(file)
    }
    // Reset input so same file can be re-selected
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // ─── Drag and drop ────────────────────────────────────────

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      uploadFile(file)
    }
  }

  // ─── Lightbox ─────────────────────────────────────────────

  const openLightbox = (image: GalleryImage, index: number) => {
    setLightboxImage(image)
    setLightboxIndex(index)
  }

  const closeLightbox = () => {
    setLightboxImage(null)
    setLightboxIndex(-1)
  }

  const goToPrev = () => {
    const newIndex = lightboxIndex - 1
    if (newIndex >= 0) {
      setLightboxImage(images[newIndex])
      setLightboxIndex(newIndex)
    }
  }

  const goToNext = () => {
    const newIndex = lightboxIndex + 1
    if (newIndex < images.length) {
      setLightboxImage(images[newIndex])
      setLightboxIndex(newIndex)
    }
  }

  // ─── Edit ─────────────────────────────────────────────────

  const openEdit = (image: GalleryImage, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setEditImage(image)
    setEditTitle(image.title || '')
    setEditDescription(image.description || '')
    setEditAltText(image.altText || '')
    setSaveError(null)
    setEditOpen(true)
  }

  const handleSave = async () => {
    if (!editImage) return
    setSaving(true)
    setSaveError(null)
    try {
      await updateImage(editImage.id, {
        title: editTitle,
        description: editDescription,
        altText: editAltText,
      })
      // Update local state
      setImages((prev) =>
        prev.map((img) =>
          img.id === editImage.id
            ? { ...img, title: editTitle, description: editDescription, altText: editAltText }
            : img
        )
      )
      // Update lightbox image if open
      setLightboxImage((prev) =>
        prev?.id === editImage.id
          ? { ...prev, title: editTitle, description: editDescription, altText: editAltText }
          : prev
      )
      setEditOpen(false)
    } catch {
      setSaveError('Failed to save changes. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // ─── Delete ───────────────────────────────────────────────

  const confirmDelete = (image: GalleryImage, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setDeleteTarget(image)
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteImage(deleteTarget.id, deleteTarget.imageUrl)
      setImages((prev) => prev.filter((img) => img.id !== deleteTarget.id))
      setDeleteOpen(false)
      setDeleteTarget(null)
      // Close lightbox if the deleted image was shown
      if (lightboxImage?.id === deleteTarget.id) {
        closeLightbox()
      }
    } catch {
      // Error handled silently — image removed from UI on re-fetch
    } finally {
      setDeleting(false)
    }
  }

  // ─── Keyboard handlers ────────────────────────────────────

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox()
      }
      if (lightboxImage) {
        if (e.key === 'ArrowLeft') goToPrev()
        if (e.key === 'ArrowRight') goToNext()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxImage, lightboxIndex, images.length])

  // ─── Render helpers ───────────────────────────────────────

  const formatDate = (date: Date) => {
    try {
      return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return ''
    }
  }

  // ─── Loading skeleton ─────────────────────────────────────

  if (loading) {
    return (
      <div className="admin-content">
        <div className="admin-page-header">
          <h1>Image Gallery</h1>
          <p className="admin-page-subtitle">Manage your uploaded images</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-48 w-full rounded-none" />
              <CardContent className="p-3">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-3 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // ─── Error state ──────────────────────────────────────────

  if (error) {
    return (
      <div className="admin-content">
        <div className="admin-page-header">
          <h1>Image Gallery</h1>
          <p className="admin-page-subtitle">Manage your uploaded images</p>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Something went wrong
          </h2>
          <p className="text-sm text-gray-500 mb-6">{error}</p>
          <Button onClick={loadImages} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  // ─── Main render ──────────────────────────────────────────

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <h1>Image Gallery</h1>
        <p className="admin-page-subtitle">Manage your uploaded images</p>
      </div>

      {/* ─── Upload Zone ──────────────────────────────────────── */}
      <div className="mb-8">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            relative cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-all
            ${
              dragOver
                ? 'border-[#00A651] bg-[rgba(0,166,81,0.06)]'
                : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
            }
            ${uploading ? 'pointer-events-none opacity-60' : ''}
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            onChange={handleFileChange}
            className="hidden"
          />

          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-10 w-10 animate-spin text-[#00A651]" />
              <p className="text-sm font-medium text-gray-700">
                Uploading...
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              {dragOver ? (
                <FileUp className="h-10 w-10 text-[#00A651]" />
              ) : (
                <Upload className="h-10 w-10 text-gray-400" />
              )}
              <div>
                <p className="text-sm font-medium text-gray-700">
                  {dragOver
                    ? 'Drop your image here'
                    : 'Drag and drop an image here, or click to browse'}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  JPG, JPEG, PNG, WEBP — max 10MB
                </p>
              </div>
              <Button type="button" variant="outline" size="sm">
                Choose File
              </Button>
            </div>
          )}
        </div>

        {uploadError && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{uploadError}</span>
            <button
              onClick={() => setUploadError(null)}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* ─── Image Grid ──────────────────────────────────────── */}
      {images.length === 0 ? (
        <div className="admin-empty-state">
          <div className="flex flex-col items-center gap-3 py-8">
            <ImageIcon className="h-12 w-12 text-gray-300" />
            <p className="text-base font-medium text-gray-500">
              No images uploaded yet
            </p>
            <p className="text-sm text-gray-400">
              Upload your first image using the zone above.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4 text-sm text-gray-500">
            {images.length} {images.length === 1 ? 'image' : 'images'} total
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <Card
                key={image.id}
                className="group cursor-pointer overflow-hidden transition-shadow hover:shadow-md"
                onClick={() => openLightbox(image, index)}
              >
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  <img
                    src={image.imageUrl}
                    alt={image.altText || image.title || 'Gallery image'}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {/* Hover actions */}
                  <div className="absolute inset-0 flex items-start justify-end gap-1 bg-black/0 p-2 opacity-0 transition-all group-hover:bg-black/30 group-hover:opacity-100">
                    <button
                      onClick={(e) => openEdit(image, e)}
                      className="rounded-md bg-white/90 p-1.5 text-gray-700 shadow-sm transition-colors hover:bg-white hover:text-[#0A2A66]"
                      title="Edit metadata"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => confirmDelete(image, e)}
                      className="rounded-md bg-white/90 p-1.5 text-gray-700 shadow-sm transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Delete image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <CardContent className="p-3">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {image.title || 'Untitled'}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {formatDate(image.createdAt)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* ─── Lightbox Modal ────────────────────────────────────── */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={closeLightbox}
        >
          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Previous */}
          {lightboxIndex > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                goToPrev()
              }}
              className="absolute left-4 z-10 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {/* Next */}
          {lightboxIndex < images.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                goToNext()
              }}
              className="absolute right-4 z-10 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
              style={{ right: '4rem' }}
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          {/* Image container */}
          <div
            className="flex max-h-[85vh] max-w-[90vw] flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxImage.imageUrl}
              alt={lightboxImage.altText || lightboxImage.title || 'Gallery image'}
              className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-2xl"
            />

            {/* Lightbox footer bar */}
            <div className="mt-4 flex w-full items-center justify-between gap-4 rounded-lg bg-black/50 px-4 py-3 text-white backdrop-blur-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {lightboxImage.title || 'Untitled'}
                </p>
                {lightboxImage.description && (
                  <p className="truncate text-xs text-white/70">
                    {lightboxImage.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    openEdit(lightboxImage)
                  }}
                  className="text-white hover:bg-white/20"
                >
                  <Pencil className="mr-1 h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    confirmDelete(lightboxImage, e)
                  }}
                  className="text-red-300 hover:bg-white/20 hover:text-red-400"
                >
                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── Edit Dialog ───────────────────────────────────────── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Image Metadata</DialogTitle>
            <DialogDescription>
              Update the title, description, and alt text for this image.
            </DialogDescription>
          </DialogHeader>

          {editImage && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-lg bg-gray-100">
                <img
                  src={editImage.imageUrl}
                  alt={editImage.altText || 'Preview'}
                  className="h-40 w-full object-contain"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Image title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <textarea
                  id="edit-description"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Optional description"
                  rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-altText">Alt Text</Label>
                <Input
                  id="edit-altText"
                  value={editAltText}
                  onChange={(e) => setEditAltText(e.target.value)}
                  placeholder="Descriptive alt text for accessibility"
                />
              </div>

              {saveError && (
                <div className="flex items-center gap-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="mr-1 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Delete Confirmation Dialog ────────────────────────── */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Image</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this image? This action cannot be
              undone. The image file will be permanently removed from the server.
            </DialogDescription>
          </DialogHeader>

          {deleteTarget && (
            <div className="overflow-hidden rounded-lg bg-gray-100">
              <img
                src={deleteTarget.imageUrl}
                alt={deleteTarget.altText || deleteTarget.title || 'Preview'}
                className="h-32 w-full object-contain"
              />
              <div className="p-3 text-center">
                <p className="text-sm font-medium text-gray-900">
                  {deleteTarget.title || 'Untitled'}
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button" disabled={deleting}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 className="mr-1 h-4 w-4" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
