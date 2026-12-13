'use client'

import { useActionState } from 'react'

import { setPollOpen } from './actions'

// 'Close voting' on an open poll, 'Reopen' on a closed one.
export default function ToggleOpenButton({ pollId, isOpen }: { pollId: number; isOpen: boolean }) {
  const [state, action, isPending] = useActionState(() => setPollOpen(pollId, !isOpen), { message: '' })

  return (
    <form action={action} className="flex flex-col items-start gap-1">
      <button
        disabled={isPending}
        className={`rounded-full border-2 px-5 py-2 font-black transition disabled:cursor-wait disabled:opacity-60 ${
          isOpen
            ? 'border-red-600 text-red-600 hover:bg-red-600 hover:text-white'
            : 'border-lime-700 text-lime-800 hover:bg-lime-600 hover:text-white'
        }`}
      >
        {isPending ? 'Saving…' : isOpen ? 'Close voting' : 'Reopen'}
      </button>
      {state.message ? (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
