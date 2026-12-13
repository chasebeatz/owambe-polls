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

export default function NewPollForm({ events }: { events: { id: number; name: string }[] }) {
  const [state, action, isPending] = useActionState(createPoll, initialState)

  return (
    <section className="card p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-full border-[3px] border-plum-950 bg-gold-400 text-xl">
          ✦
        </span>
        <h2 className="font-display text-2xl font-black sm:text-3xl">New poll</h2>
      </div>

      {/* The key remounts the inputs after each submit, so they show what the action returned:
          what you typed after an error, empty boxes after a success. */}
      <form key={JSON.stringify(state)} action={action} className="mt-6 space-y-5">
        <div>
          <label htmlFor="question" className="field-label">
            Question
          </label>
          <input
            id="question"
            name="question"
            defaultValue={state.question}
            maxLength={120}
            placeholder="Whose jollof wins?"
            className="field"
          />
        </div>

        <fieldset>
          <legend className="field-label">
            Options <span className="font-sans font-medium normal-case tracking-normal text-plum-700/70">(2 to 6, leave the rest empty)</span>
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: OPTION_BOXES }, (_, i) => (
              <div key={i} className="relative">
                <span
                  aria-hidden="true"
                  className="font-display pointer-events-none absolute left-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-plum-900 text-xs font-bold text-gold-400"
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <input
                  name="option"
                  aria-label={`Option ${i + 1}`}
                  defaultValue={state.options[i] ?? ''}
                  maxLength={60}
                  placeholder={`Option ${i + 1}`}
                  className="field pl-12"
                />
              </div>
            ))}
          </div>
        </fieldset>

        {events.length > 0 ? (
          <div>
            <label htmlFor="event_id" className="field-label">
              Add to event <span className="font-sans font-medium normal-case tracking-normal text-plum-700/70">(optional)</span>
            </label>
            <select id="event_id" name="event_id" defaultValue="" className="field">
              <option value="">No event: a poll on its own</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <button disabled={isPending} className="btn btn-coral btn-lg w-full sm:w-auto">
          {isPending ? 'Saving…' : 'Create poll'}
        </button>
      </form>

      {state.message ? (
        <p
          role={state.ok ? 'status' : 'alert'}
          className={`mt-5 rounded-2xl border-[3px] px-4 py-3 font-bold ${
            state.ok ? 'border-teal-500 bg-teal-400/20 text-plum-900' : 'border-coral-500 bg-coral-400/15 text-coral-500'
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </section>
  )
}
