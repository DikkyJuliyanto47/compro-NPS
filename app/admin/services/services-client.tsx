'use client'

import { useState, useEffect, useTransition, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  createService,
  updateService,
  deleteService,
  moveUp,
  moveDown,
} from './actions'
import type { Service } from '@/app/lib/types'

/* ─── Types ─────────────────────────────────────────────── */

type FormFields = {
  serviceName: string
  description: string
  icon: string
  displayOrder: number
}

const EMPTY_FORM: FormFields = {
  serviceName: '',
  description: '',
  icon: '',
  displayOrder: 0,
}

/* ─── Component ─────────────────────────────────────────── */

export function ServicesClient({
  services: initialServices,
}: {
  services: Service[]
}) {
  const router = useRouter()
  const [services, setServices] = useState<Service[]>(initialServices)
  const [isPending, startTransition] = useTransition()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormFields>(EMPTY_FORM)
  const [error, setError] = useState('')
  const nameInputRef = useRef<HTMLInputElement>(null)

  /* Sync server data on re-render (after router.refresh) */
  useEffect(() => {
    setServices(initialServices)
  }, [initialServices])

  /* Focus name field when modal opens */
  useEffect(() => {
    if (modalOpen && nameInputRef.current) {
      // small delay so the input is rendered
      setTimeout(() => nameInputRef.current?.focus(), 50)
    }
  }, [modalOpen])

  /* ─── Modal helpers ─────────────────────────────────── */

  const openCreate = () => {
    const nextOrder =
      services.length > 0
        ? Math.max(...services.map((s) => s.displayOrder)) + 1
        : 0
    setEditingId(null)
    setForm({ ...EMPTY_FORM, displayOrder: nextOrder })
    setError('')
    setModalOpen(true)
  }

  const openEdit = (svc: Service) => {
    setEditingId(svc.id)
    setForm({
      serviceName: svc.serviceName,
      description: svc.description,
      icon: svc.icon ?? '',
      displayOrder: svc.displayOrder,
    })
    setError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setError('')
  }

  /* ─── Form handler ───────────────────────────────────── */

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: name === 'displayOrder' ? (parseInt(value, 10) || 0) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!form.serviceName.trim()) {
      setError('Service name is required')
      return
    }

    startTransition(async () => {
      try {
        const payload = {
          serviceName: form.serviceName.trim(),
          description: form.description,
          icon: form.icon || null,
          displayOrder: form.displayOrder,
        }
        if (editingId) {
          await updateService(editingId, payload)
        } else {
          await createService(payload)
        }
        closeModal()
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save service')
      }
    })
  }

  /* ─── Delete ─────────────────────────────────────────── */

  const handleDelete = (svc: Service) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${svc.serviceName}"? This action cannot be undone.`
      )
    )
      return

    startTransition(async () => {
      try {
        await deleteService(svc.id)
        router.refresh()
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to delete service'
        )
      }
    })
  }

  /* ─── Reorder ────────────────────────────────────────── */

  const handleMoveUp = (id: string) => {
    startTransition(async () => {
      try {
        await moveUp(id)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to reorder')
      }
    })
  }

  const handleMoveDown = (id: string) => {
    startTransition(async () => {
      try {
        await moveDown(id)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to reorder')
      }
    })
  }

  /* ─── Render ─────────────────────────────────────────── */

  return (
    <>
      {/* Error banner */}
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span className="flex-1">{error}</span>
          <button
            onClick={() => setError('')}
            className="text-red-400 hover:text-red-600"
            aria-label="Dismiss"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-gray-500">
          {services.length} service{services.length !== 1 ? 's' : ''}
        </span>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A651] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#009247]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Create Service
        </button>
      </div>

      {/* Body */}
      {services.length === 0 ? (
        <div className="admin-empty-state">
          <div className="mb-4 flex justify-center text-gray-300">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            >
              <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <p className="mb-1 font-medium text-gray-700">No services yet</p>
          <p className="mb-4 text-sm text-gray-400">
            Create your first service to get started.
          </p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00A651] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#009247]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Create Service
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/80">
                  <th className="w-20 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Order
                  </th>
                  <th className="w-16 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Icon
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Description
                  </th>
                  <th className="w-52 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {services.map((svc, index) => (
                  <tr
                    key={svc.id}
                    className="transition-colors hover:bg-gray-50/50"
                  >
                    {/* Order + reorder buttons */}
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-1.5">
                        <span className="min-w-[1.5rem] text-sm text-gray-400">
                          {svc.displayOrder}
                        </span>
                        <div className="flex flex-col gap-px">
                          <button
                            onClick={() => handleMoveUp(svc.id)}
                            disabled={index === 0 || isPending}
                            className="flex h-3.5 w-5 items-center justify-center rounded-sm text-gray-400 transition-colors hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-30"
                            title="Move up"
                            aria-label="Move up"
                          >
                            <svg
                              width="10"
                              height="6"
                              viewBox="0 0 10 6"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                            >
                              <path d="M1 5l4-4 4 4" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleMoveDown(svc.id)}
                            disabled={index === services.length - 1 || isPending}
                            className="flex h-3.5 w-5 items-center justify-center rounded-sm text-gray-400 transition-colors hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-30"
                            title="Move down"
                            aria-label="Move down"
                          >
                            <svg
                              width="10"
                              height="6"
                              viewBox="0 0 10 6"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                            >
                              <path d="M1 1l4 4 4-4" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Icon preview */}
                    <td className="px-4 py-3 align-middle">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-sm font-medium text-gray-600">
                        {svc.icon || '—'}
                      </span>
                    </td>

                    {/* Service name */}
                    <td className="px-4 py-3 align-middle">
                      <span className="text-sm font-medium text-gray-900">
                        {svc.serviceName}
                      </span>
                    </td>

                    {/* Description preview */}
                    <td className="max-w-xs px-4 py-3 align-middle">
                      <span className="line-clamp-2 block text-sm leading-snug text-gray-500">
                        {svc.description || '—'}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(svc)}
                          disabled={isPending}
                          className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-200 disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(svc)}
                          disabled={isPending}
                          className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-100 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {isPending && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/5">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#00A651] border-t-transparent" />
        </div>
      )}

      {/* ─── Modal ─────────────────────────────────────── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeModal}
          />

          {/* Dialog */}
          <div className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl">
            <h2 className="mb-5 text-lg font-semibold text-gray-900">
              {editingId ? 'Edit Service' : 'Create Service'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Service Name */}
              <div>
                <label
                  htmlFor="serviceName"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Service Name <span className="text-red-500">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="serviceName"
                  type="text"
                  name="serviceName"
                  value={form.serviceName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition-colors focus:border-[#00A651] focus:ring-2 focus:ring-[#00A651]/20"
                  placeholder="e.g. Web Development"
                />
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition-colors focus:border-[#00A651] focus:ring-2 focus:ring-[#00A651]/20"
                  placeholder="Describe the service..."
                />
              </div>

              {/* Icon */}
              <div>
                <label
                  htmlFor="icon"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Icon
                </label>
                <input
                  id="icon"
                  type="text"
                  name="icon"
                  value={form.icon}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition-colors focus:border-[#00A651] focus:ring-2 focus:ring-[#00A651]/20"
                  placeholder="e.g. code, design, settings"
                />
                <p className="mt-1 text-xs text-gray-400">
                  Icon name or identifier
                </p>
              </div>

              {/* Display Order */}
              <div>
                <label
                  htmlFor="displayOrder"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Display Order
                </label>
                <input
                  id="displayOrder"
                  type="number"
                  name="displayOrder"
                  value={form.displayOrder}
                  onChange={handleChange}
                  min={0}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition-colors focus:border-[#00A651] focus:ring-2 focus:ring-[#00A651]/20"
                />
              </div>

              {/* Form error */}
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Form actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg bg-[#00A651] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#009247] disabled:opacity-50"
                >
                  {isPending
                    ? 'Saving...'
                    : editingId
                      ? 'Update Service'
                      : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
