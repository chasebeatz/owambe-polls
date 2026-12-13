'use client'

import { useActionState } from 'react'

import { createPoll, type CreatePollState } from './actions'

const OPTION_BOXES = 6

const initialState: CreatePollState = {
  ok: false,
  message: '',
  question: '',
  options: Array(OPTION_BOXES).fill(''),
}

const inputClass =
  'w-full rounded-2xl border-2 border-zinc-300 px-4 py-3 text-lg outline-none transition focus:border-fuchsia-600 focus:ring-4 focus:ring-fuchsia-200'

export default function NewPollForm() {
  const [state, action, isPending] = useActionState(createPoll, initialState)

  return (
    <section className="rounded-3xl bg-white p-6 text-zinc-900 shadow-[0_10px_0_rgba(0,0,0,0.2)] sm:p-8">
      <h2 className="text-3xl font-black tracking-tight">New poll</h2>

      {/* The key remounts the inputs after each submit, so they show what the action returned:
          what you typed after an error, empty boxes after a success. */}
      <form key={JSON.stringify(state)} action={action} className="mt-6 space-y-5">
        <div>
          <label htmlFor="question" className="mb-2 block text-sm font-bold uppercase tracking-wider text-fuchsia-700">
            Question
          </label>
          <input
            id="question"
            name="question"
            defaultValue={state.question}
            maxLength={120}
            placeholder="Whose jollof wins?"
            className={inputClass}
          />
        </div>

        <fieldset>
          <legend className="mb-2 block text-sm font-bold uppercase tracking-wider text-fuchsia-700">
            Options <span className="font-normal normal-case tracking-normal text-zinc-500">(2 to 6, leave the rest empty)</span>
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: OPTION_BOXES }, (_, i) => (
              <input
                key={i}
                name="option"
                aria-label={`Option ${i + 1}`}
                defaultValue={state.options[i] ?? ''}
                maxLength={60}
                placeholder={`Option ${i + 1}`}
                className={inputClass}
              />
            ))}
          </div>
        </fieldset>

        <button
          disabled={isPending}
          className="w-full rounded-full bg-black px-6 py-4 text-xl font-black text-yellow-300 shadow-[0_6px_0_rgba(0,0,0,0.25)] transition hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0.5 disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:px-12"
        >
          {isPending ? 'Saving…' : 'Create poll'}
        </button>
      </form>

      {state.message ? (
        <p
          role={state.ok ? 'status' : 'alert'}
          className={`mt-5 rounded-2xl border-2 px-4 py-3 font-semibold ${
            state.ok ? 'border-green-300 bg-green-50 text-green-800' : 'border-red-300 bg-red-50 text-red-700'
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </section>
  )
}
