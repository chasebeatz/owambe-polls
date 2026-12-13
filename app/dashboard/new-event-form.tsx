'use client'

import { useActionState } from 'react'

import { createEvent, type CreateEventState } from './actions'

const initialState: CreateEventState = { ok: false, message: '', name: '' }

export default function NewEventForm() {
  const [state, action, isPending] = useActionState(createEvent, initialState)

  return (
    <form key={JSON.stringify(state)} action={action} className="space-y-3">
      <label htmlFor="event-name" className="field-label text-gold-300">
        New event
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="event-name"
          name="name"
          defaultValue={state.name}
          maxLength={80}
          placeholder="Tunde & Bisi's owambe 2026"
          className="field flex-1"
        />
        <button disabled={isPending} className="btn btn-gold">
          {isPending ? 'Creating…' : 'Create event'}
        </button>
      </div>
      {state.message ? (
        <p role={state.ok ? 'status' : 'alert'} className={`font-bold ${state.ok ? 'text-teal-400' : 'text-coral-400'}`}>
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
