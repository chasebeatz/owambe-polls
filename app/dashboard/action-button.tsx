'use client'

import { useActionState } from 'react'

import type { ActionResult } from './actions'

/**
 * A button that runs one server action (already bound to its poll/event) and shows
 * any message under it. With `confirmText`, the host must confirm first (e.g. Delete).
 */
export default function ActionButton({
  action,
  children,
  pendingText = 'Saving…',
  confirmText,
  className = 'btn btn-cream btn-sm',
}: {
  action: () => Promise<ActionResult>
  children: React.ReactNode
  pendingText?: string
  confirmText?: string
  className?: string
}) {
  const [state, run, isPending] = useActionState(() => action(), { message: '' })

  return (
    <form action={run} className="inline-flex flex-col items-start gap-1">
      <button
        disabled={isPending}
        className={className}
        onClick={(e) => {
          if (confirmText && !window.confirm(confirmText)) e.preventDefault()
        }}
      >
        {isPending ? pendingText : children}
      </button>
      {state.message ? (
        <p role="alert" className="max-w-56 text-sm font-semibold text-coral-500">
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
