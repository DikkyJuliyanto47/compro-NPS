'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import CodeBlock from '@tiptap/extension-code-block'
import Image from '@tiptap/extension-image'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { ContentStatus } from '@/app/lib/types'

interface ProjectFormData {
  projectName: string
  clientName: string
  projectCategory: string
  imageUrl: string
  completionYear: string
  description: string
  status: ContentStatus
}

interface ProjectFormProps {
  initialData?: ProjectFormData
  submitAction: (data: ProjectFormData) => Promise<{ error?: string }>
  cancelHref: string
}

function MenuBar({ editor }: { editor: any }) {
  if (!editor) return null

  const addLink = useCallback(() => {
    const url = window.prompt('URL')
    if (url) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    }
  }, [editor])

  const addImage = useCallback(() => {
    const url = window.prompt('Image URL')
    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }, [editor])

  const buttons = [
    { active: editor.isActive('bold'), onClick: () => editor.chain().focus().toggleBold().run(), label: 'B', style: { fontWeight: 700 } },
    { active: editor.isActive('italic'), onClick: () => editor.chain().focus().toggleItalic().run(), label: 'I', style: { fontStyle: 'italic' } },
    { active: editor.isActive('underline'), onClick: () => editor.chain().focus().toggleUnderline().run(), label: 'U', style: { textDecoration: 'underline' } },
    { active: editor.isActive('strike'), onClick: () => editor.chain().focus().toggleStrike().run(), label: 'S', style: { textDecoration: 'line-through' } },
    { type: 'divider' },
    { active: editor.isActive('heading', { level: 2 }), onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), label: 'H2' },
    { active: editor.isActive('heading', { level: 3 }), onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), label: 'H3' },
    { type: 'divider' },
    { active: editor.isActive('bulletList'), onClick: () => editor.chain().focus().toggleBulletList().run(), label: '• List' },
    { active: editor.isActive('orderedList'), onClick: () => editor.chain().focus().toggleOrderedList().run(), label: '1. List' },
    { type: 'divider' },
    { active: editor.isActive({ textAlign: 'left' }), onClick: () => editor.chain().focus().setTextAlign('left').run(), label: '◀' },
    { active: editor.isActive({ textAlign: 'center' }), onClick: () => editor.chain().focus().setTextAlign('center').run(), label: '▶' },
    { active: editor.isActive({ textAlign: 'right' }), onClick: () => editor.chain().focus().setTextAlign('right').run(), label: '▶▶' },
    { type: 'divider' },
    { active: editor.isActive('link'), onClick: addLink, label: '🔗' },
    { onClick: addImage, label: '🖼' },
    { active: editor.isActive('codeBlock'), onClick: () => editor.chain().focus().toggleCodeBlock().run(), label: '</>' },
    { type: 'divider' },
    { onClick: () => editor.chain().focus().undo().run(), label: '↩' },
    { onClick: () => editor.chain().focus().redo().run(), label: '↪' },
  ]

  return (
    <div className="flex flex-wrap gap-1 p-2 border-b border-gray-200 bg-gray-50 rounded-t-lg">
      {buttons.map((btn, i) =>
        btn.type === 'divider' ? (
          <div key={i} className="w-px h-6 bg-gray-300 mx-1 self-center" />
        ) : (
          <button
            key={i}
            type="button"
            onClick={btn.onClick}
            className={`px-2 py-1 text-sm rounded transition-colors ${
              btn.active
                ? 'bg-[#00A651] text-white'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
            style={btn.style}
          >
            {btn.label}
          </button>
        )
      )}
    </div>
  )
}

export default function ProjectForm({ initialData, submitAction, cancelHref }: ProjectFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const isEditing = !!initialData

  const [projectName, setProjectName] = useState(initialData?.projectName ?? '')
  const [clientName, setClientName] = useState(initialData?.clientName ?? '')
  const [projectCategory, setProjectCategory] = useState(initialData?.projectCategory ?? '')
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? '')
  const [completionYear, setCompletionYear] = useState(initialData?.completionYear ?? '')
  const [status, setStatus] = useState<ContentStatus>(initialData?.status ?? 'DRAFT')

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Underline,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      CodeBlock,
      Image,
    ],
    content: initialData?.description ?? '',
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[250px] px-4 py-3',
      },
    },
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const description = editor?.getHTML() ?? ''

    if (!projectName.trim()) {
      setError('Project name is required')
      setSaving(false)
      return
    }

    const result = await submitAction({
      projectName: projectName.trim(),
      clientName: clientName.trim(),
      projectCategory: projectCategory.trim(),
      imageUrl: imageUrl.trim(),
      completionYear,
      description,
      status,
    })

    if (result.error) {
      setError(result.error)
      setSaving(false)
    } else {
      router.push('/admin/projects')
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Project Name */}
        <div>
          <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 mb-1">
            Project Name <span className="text-red-500">*</span>
          </label>
          <input
            id="projectName"
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00A651] focus:border-transparent"
            placeholder="e.g. Corporate Office Renovation"
          />
        </div>

        {/* Client Name */}
        <div>
          <label htmlFor="clientName" className="block text-sm font-medium text-gray-700 mb-1">
            Client Name
          </label>
          <input
            id="clientName"
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00A651] focus:border-transparent"
            placeholder="e.g. ABC Corp"
          />
        </div>

        {/* Category */}
        <div>
          <label htmlFor="projectCategory" className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <input
            id="projectCategory"
            type="text"
            value={projectCategory}
            onChange={(e) => setProjectCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00A651] focus:border-transparent"
            placeholder="e.g. Commercial, Residential"
          />
        </div>

        {/* Image URL */}
        <div>
          <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">
            Image URL
          </label>
          <input
            id="imageUrl"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00A651] focus:border-transparent"
            placeholder="https://example.com/image.jpg"
          />
        </div>

        {/* Completion Year */}
        <div>
          <label htmlFor="completionYear" className="block text-sm font-medium text-gray-700 mb-1">
            Completion Year
          </label>
          <input
            id="completionYear"
            type="number"
            value={completionYear}
            onChange={(e) => setCompletionYear(e.target.value)}
            min={1900}
            max={2100}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00A651] focus:border-transparent"
            placeholder="e.g. 2024"
          />
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ContentStatus)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00A651] focus:border-transparent"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>
      </div>

      {/* Description (TipTap) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <div className="border border-gray-300 rounded-lg overflow-hidden">
          <MenuBar editor={editor} />
          <EditorContent editor={editor} />
        </div>
        <p className="text-xs text-gray-400 mt-1">
          Rich text editor — use the toolbar above to format content.
        </p>
      </div>

      {/* Image Preview */}
      {imageUrl && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Image Preview
          </label>
          <div className="border border-gray-200 rounded-lg overflow-hidden max-w-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Preview"
              className="w-full h-48 object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none'
              }}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-[#00A651] text-white font-medium text-sm rounded-lg hover:bg-[#009247] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? 'Saving...' : isEditing ? 'Update Project' : 'Create Project'}
        </button>
        <a
          href={cancelHref}
          className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium text-sm rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </a>
      </div>
    </form>
  )
}
