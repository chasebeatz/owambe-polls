'use client'

import { useActionState } from 'react'

import { vote } from './actions'
import { colourFor } from '@/components/colours'

type Option = { id: number; label: string }

export default function VoteButtons({ code, options }: { code: string; options: Option[] }) {
  const [state, action, isPending] = useActionState(vote, { message: '' })

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="code" value={code} />
      {options.map((option, i) => (
        <button
          key={option.id}
          name="option_id"
          value={option.id}
          disabled={isPending}
          className={`block w-full rounded-3xl px-6 py-6 text-left text-2xl font-black shadow-[0_8px_0_rgba(0,0,0,0.25)] transition active:translate-y-1 active:shadow-[0_3px_0_rgba(0,0,0,0.25)] disabled:opacity-60 sm:text-3xl ${colourFor(i).button}`}
        >
          {option.label}
        </button>
      ))}

      <p aria-live="polite" className="min-h-8 text-center text-lg font-bold text-white">
        {isPending ? 'Sending your vote…' : state.message}
      </p>
    </form>
  )
}
