'use client'

import { useTransition } from 'react'

export function DeleteButton({
  deleteAction,
  id,
}: {
  deleteAction: (formData: FormData) => Promise<void>
  id: string
}) {
  const [isPending, startTransition] = useTransition()

  return (
    <form
      action={deleteAction}
      onSubmit={(e) => {
        if (!confirm('Are you sure you want to delete this content section?')) {
          e.preventDefault()
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={isPending}
        className="admin-btn admin-btn-danger"
      >
        {isPending ? 'Deleting...' : 'Delete'}
      </button>
    </form>
  )
}
