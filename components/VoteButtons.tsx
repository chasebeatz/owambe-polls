'use client'

import { useActionState } from 'react'

import { vote } from '@/app/p/[code]/actions'

import { colourFor } from './colours'

type Option = { id: number; label: string }

/** Big, full-width option buttons: one tap votes. */
export default function VoteButtons({ code, back, options }: { code: string; back: string; options: Option[] }) {
  const [state, action, isPending] = useActionState(vote, { message: '' })

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="back" value={back} />
      {options.map((option, i) => (
        <button
          key={option.id}
          name="option_id"
          value={option.id}
          disabled={isPending}
          style={{ animationDelay: `${i * 0.09}s` }}
          className={`slide-pop vote-btn font-display flex w-full items-center gap-4 rounded-[1.75rem] border-[3px] border-plum-950 px-5 py-5 text-left text-2xl font-black shadow-[6px_6px_0_var(--color-plum-950)] transition active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0_var(--color-plum-950)] disabled:opacity-60 sm:text-3xl ${
            colourFor(i).button
          }`}
        >
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-plum-950 bg-cream-50 text-base text-plum-900"
          >
            {String.fromCharCode(65 + i)}
          </span>
          <span className="min-w-0 break-words">{option.label}</span>
        </button>
      ))}

      <p aria-live="polite" className="min-h-8 text-center text-lg font-bold text-gold-300">
        {isPending ? 'Sending your vote…' : state.message}
      </p>
    </form>
  )
}
