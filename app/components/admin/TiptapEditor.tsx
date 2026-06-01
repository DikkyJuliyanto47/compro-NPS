'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import CodeBlock from '@tiptap/extension-code-block'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import { useEffect } from 'react'

interface TiptapEditorProps {
  content: string
  onChange: (html: string) => void
  placeholder?: string
}

export default function TiptapEditor({
  content,
  onChange,
  placeholder = 'Write your content here...',
}: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
      }),
      Image.configure({ inline: true }),
      Link.configure({ openOnClick: false }),
      CodeBlock,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Underline,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'tiptap-editor-content',
      },
    },
  })

  // Sync external content changes
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  if (!editor) return null

  const ToolbarButton = ({
    onClick,
    active,
    label,
    children,
  }: {
    onClick: () => void
    active?: boolean
    label: string
    children: React.ReactNode
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={`tiptap-toolbar-btn ${active ? 'tiptap-toolbar-btn-active' : ''}`}
      title={label}
      aria-label={label}
    >
      {children}
    </button>
  )

  const addLink = () => {
    const url = window.prompt('Enter URL:')
    if (url) {
      editor.chain().focus().setLink({ href: url }).run()
    }
  }

  const addImage = () => {
    const url = window.prompt('Enter image URL:')
    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }

  return (
    <div className="tiptap-editor-wrapper">
      <div className="tiptap-toolbar">
        <div className="tiptap-toolbar-group">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            active={editor.isActive('heading', { level: 1 })}
            label="Heading 1"
          >
            H1
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            active={editor.isActive('heading', { level: 2 })}
            label="Heading 2"
          >
            H2
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            active={editor.isActive('heading', { level: 3 })}
            label="Heading 3"
          >
            H3
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
            active={editor.isActive('heading', { level: 4 })}
            label="Heading 4"
          >
            H4
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}
            active={editor.isActive('heading', { level: 5 })}
            label="Heading 5"
          >
            H5
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}
            active={editor.isActive('heading', { level: 6 })}
            label="Heading 6"
          >
            H6
          </ToolbarButton>
        </div>

        <div className="tiptap-toolbar-separator" />

        <div className="tiptap-toolbar-group">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive('bold')}
            label="Bold"
          >
            <strong>B</strong>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive('italic')}
            label="Italic"
          >
            <em>I</em>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            active={editor.isActive('underline')}
            label="Underline"
          >
            <span style={{ textDecoration: 'underline' }}>U</span>
          </ToolbarButton>
        </div>

        <div className="tiptap-toolbar-separator" />

        <div className="tiptap-toolbar-group">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            active={editor.isActive('bulletList')}
            label="Bullet List"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2 4a1 1 0 110-2 1 1 0 010 2zm3-1h9v2H5V3zm-3 5a1 1 0 110-2 1 1 0 010 2zm3-1h9v2H5V7zm-3 5a1 1 0 110-2 1 1 0 010 2zm3-1h9v2H5v-2z"/></svg>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            active={editor.isActive('orderedList')}
            label="Numbered List"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2 3h1v1H2V3zm2 0h10v1H4V3zM2 7h1v1H2V7zm2 0h10v1H4V7zm-2 4h1v1H2v-1zm2 0h10v1H4v-1z"/></svg>
          </ToolbarButton>
        </div>

        <div className="tiptap-toolbar-separator" />

        <div className="tiptap-toolbar-group">
          <ToolbarButton
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
            active={editor.isActive({ textAlign: 'left' })}
            label="Align Left"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M1 2h14v1H1zm0 4h10v1H1zm0 4h14v1H1zm0 4h10v1H1z"/></svg>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            active={editor.isActive({ textAlign: 'center' })}
            label="Align Center"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M1 2h14v1H1zm2 4h10v1H3zm-2 4h14v1H1zm2 4h10v1H3z"/></svg>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
            active={editor.isActive({ textAlign: 'right' })}
            label="Align Right"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M1 2h14v1H1zm4 4h10v1H5zm0 4h14v1H5zm4 4h10v1H9z"/></svg>
          </ToolbarButton>
        </div>

        <div className="tiptap-toolbar-separator" />

        <div className="tiptap-toolbar-group">
          <ToolbarButton onClick={addLink} active={editor.isActive('link')} label="Insert Link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
          </ToolbarButton>
          <ToolbarButton onClick={addImage} active={editor.isActive('image')} label="Insert Image">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            active={editor.isActive('codeBlock')}
            label="Code Block"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
          </ToolbarButton>
        </div>
      </div>
      <EditorContent editor={editor} className="tiptap-editor" />
      <input type="hidden" value={editor.getHTML()} readOnly />
      <style>{`
        .tiptap-editor-wrapper {
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          overflow: hidden;
          background: #fff;
        }
        .tiptap-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px;
          padding: 6px 8px;
          border-bottom: 1px solid #e2e8f0;
          background: #f8fafc;
        }
        .tiptap-toolbar-group {
          display: flex;
          align-items: center;
          gap: 2px;
        }
        .tiptap-toolbar-separator {
          width: 1px;
          height: 24px;
          background: #e2e8f0;
          margin: 0 4px;
        }
        .tiptap-toolbar-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: #475569;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s;
        }
        .tiptap-toolbar-btn:hover {
          background: #e2e8f0;
          color: #0A2A66;
        }
        .tiptap-toolbar-btn-active {
          background: rgba(0, 166, 81, 0.1);
          color: #00A651;
        }
        .tiptap-toolbar-btn svg {
          width: 16px;
          height: 16px;
        }
        .tiptap-editor {
          padding: 16px;
          min-height: 300px;
        }
        .tiptap-editor-content {
          outline: none;
          min-height: 300px;
        }
        .tiptap-editor-content p {
          margin: 0 0 8px;
          line-height: 1.7;
          color: #1e293b;
        }
        .tiptap-editor-content h1,
        .tiptap-editor-content h2,
        .tiptap-editor-content h3,
        .tiptap-editor-content h4,
        .tiptap-editor-content h5,
        .tiptap-editor-content h6 {
          margin: 16px 0 8px;
          color: #0A2A66;
          font-weight: 600;
          line-height: 1.3;
        }
        .tiptap-editor-content h1 { font-size: 1.75em; }
        .tiptap-editor-content h2 { font-size: 1.4em; }
        .tiptap-editor-content h3 { font-size: 1.2em; }
        .tiptap-editor-content ul,
        .tiptap-editor-content ol {
          padding-left: 24px;
          margin: 0 0 8px;
        }
        .tiptap-editor-content li {
          margin-bottom: 4px;
          color: #1e293b;
        }
        .tiptap-editor-content a {
          color: #00A651;
          text-decoration: underline;
        }
        .tiptap-editor-content blockquote {
          border-left: 3px solid #00A651;
          margin: 0 0 8px;
          padding: 8px 16px;
          background: #f8fafc;
          border-radius: 0 6px 6px 0;
          color: #475569;
        }
        .tiptap-editor-content pre {
          background: #1e293b;
          color: #e2e8f0;
          padding: 16px;
          border-radius: 8px;
          overflow-x: auto;
          margin: 0 0 8px;
          font-size: 13px;
          line-height: 1.5;
        }
        .tiptap-editor-content code {
          font-family: monospace;
          font-size: 0.9em;
        }
        .tiptap-editor-content pre code {
          background: none;
          color: inherit;
          padding: 0;
        }
        .tiptap-editor-content img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 8px 0;
        }
        .tiptap-editor-content p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #94a3b8;
          pointer-events: none;
          height: 0;
        }
      `}</style>
    </div>
  )
}
