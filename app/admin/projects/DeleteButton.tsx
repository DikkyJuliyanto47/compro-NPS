'use client'

import { useFormStatus } from 'react-dom'

interface DeleteButtonProps {
  onDelete: () => Promise<void>
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {pending ? 'Deleting...' : 'Delete'}
    </button>
  )
}

export default function DeleteButton({ onDelete }: DeleteButtonProps) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      e.preventDefault()
    }
  }

  return (
    <form action={onDelete} onSubmit={handleSubmit}>
      <SubmitButton />
    </form>
  )
}
