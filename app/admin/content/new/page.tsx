'use client'

export const dynamic = 'force-dynamic'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import TiptapEditor from '@/app/components/admin/TiptapEditor'
import { createContent } from '../actions'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
}

export default function NewContentPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [description, setDescription] = useState('')
  const [featuredImage, setFeaturedImage] = useState('')
  const [status, setStatus] = useState('DRAFT')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleTitleChange = useCallback(
    (value: string) => {
      setTitle(value)
      if (!slugEdited) {
        setSlug(slugify(value))
      }
    },
    [slugEdited]
  )

  const handleSlugChange = useCallback((value: string) => {
    setSlugEdited(true)
    setSlug(value)
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.set('title', title)
      formData.set('slug', slug)
      formData.set('description', description)
      formData.set('featuredImage', featuredImage)
      formData.set('status', status)

      await createContent(formData)
      router.push('/admin/content')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create content section')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1>New Content Section</h1>
          <p className="admin-page-subtitle">Create a new content section for your website</p>
        </div>
      </div>

      <div className="admin-form-card">
        {error && (
          <div className="admin-form-error">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-form-field">
            <label htmlFor="title" className="admin-form-label">
              Title <span className="admin-form-required">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="admin-form-input"
              placeholder="Enter section title"
              required
            />
          </div>

          <div className="admin-form-field">
            <label htmlFor="slug" className="admin-form-label">
              Slug <span className="admin-form-required">*</span>
            </label>
            <input
              id="slug"
              type="text"
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              className="admin-form-input admin-form-input-mono"
              placeholder="auto-generated-from-title"
              required
            />
            <p className="admin-form-hint">
              URL identifier. Auto-generated from title but can be edited.
              Use lowercase letters, numbers, and hyphens.
            </p>
          </div>

          <div className="admin-form-field">
            <label htmlFor="description" className="admin-form-label">
              Description <span className="admin-form-required">*</span>
            </label>
            <TiptapEditor
              content={description}
              onChange={setDescription}
              placeholder="Write your content here..."
            />
            {!description && (
              <p className="admin-form-hint">Enter the main body of your content section.</p>
            )}
          </div>

          <div className="admin-form-field">
            <label htmlFor="featuredImage" className="admin-form-label">
              Featured Image URL
            </label>
            <input
              id="featuredImage"
              type="url"
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              className="admin-form-input"
              placeholder="https://example.com/image.jpg"
            />
            <p className="admin-form-hint">Optional. Provide a URL for the featured image.</p>
          </div>

          <div className="admin-form-field">
            <label htmlFor="status" className="admin-form-label">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="admin-form-select"
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </div>

          <div className="admin-form-actions">
            <Link href="/admin/content" className="admin-btn admin-btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Content Section'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .admin-form-card {
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
          padding: 32px;
          max-width: 800px;
        }
        .admin-form-error {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #fef2f2;
          color: #dc2626;
          font-size: 14px;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 24px;
        }
        .admin-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .admin-form-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .admin-form-label {
          font-size: 14px;
          font-weight: 600;
          color: #334155;
        }
        .admin-form-required {
          color: #dc2626;
        }
        .admin-form-input {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          outline: none;
          transition: border-color 0.2s;
        }
        .admin-form-input:focus {
          border-color: #00A651;
          box-shadow: 0 0 0 3px rgba(0, 166, 81, 0.1);
        }
        .admin-form-input-mono {
          font-family: monospace;
          font-size: 13px;
        }
        .admin-form-select {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          background: #fff;
          outline: none;
          cursor: pointer;
          transition: border-color 0.2s;
        }
        .admin-form-select:focus {
          border-color: #00A651;
          box-shadow: 0 0 0 3px rgba(0, 166, 81, 0.1);
        }
        .admin-form-hint {
          font-size: 12px;
          color: #94a3b8;
          margin: 2px 0 0;
          line-height: 1.4;
        }
        .admin-form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          padding-top: 8px;
          border-top: 1px solid #f1f5f9;
        }
        .admin-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s;
          text-decoration: none;
          line-height: 1;
        }
        .admin-btn-primary {
          background: #00A651;
          color: #fff;
        }
        .admin-btn-primary:hover {
          background: #009247;
        }
        .admin-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .admin-btn-secondary {
          background: #fff;
          color: #475569;
          border: 1px solid #e2e8f0;
        }
        .admin-btn-secondary:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
        }
      `}</style>
    </div>
  )
}
