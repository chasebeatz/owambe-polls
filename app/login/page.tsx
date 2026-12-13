'use client'

import { useActionState } from 'react'

import Logo from '@/components/Logo'

import { authenticate } from './actions'
import PartyBackdrop from '@/components/PartyBackdrop'

export default function LoginPage() {
  const [state, action, isPending] = useActionState(authenticate, { message: '' })

  return (
    <main className="ankara-page flex flex-1 flex-col">
      <PartyBackdrop />
      <div className="ankara-strip" />
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-10">
        <div className="mb-8">
          <Logo size="lg" />
        </div>

        <section className="card w-full max-w-md p-7 sm:p-10">
          <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-coral-500">For hosts</p>
          <h1 className="font-display mt-2 text-4xl font-black leading-tight sm:text-5xl">Hosts, come in!</h1>
          <p className="mt-3 text-plum-800">
            Log in to make and present your polls. New here? Enter your details and tap{' '}
            <strong className="text-plum-950">Create an account</strong>.
          </p>

          <form action={action} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="field" />
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                aria-describedby="password-help"
                className="field"
              />
              <p id="password-help" className="mt-2 text-sm text-plum-700">
                Creating an account? Use at least 8 characters.
              </p>
            </div>

            {state.message ? (
              <p role="alert" className="rounded-2xl border-[3px] border-coral-500 bg-coral-400/15 px-4 py-3 font-bold text-coral-500">
                {state.message}
              </p>
            ) : null}

            <div className="space-y-3 pt-2">
              <button name="intent" value="login" disabled={isPending} className="btn btn-plum btn-lg w-full">
                {isPending ? 'Please wait…' : 'Log in'}
              </button>
              <button name="intent" value="signup" disabled={isPending} className="btn btn-gold w-full">
                Create an account
              </button>
            </div>
          </form>
        </section>
      </div>
      <div className="ankara-strip rotate-180" />
    </main>
  )
}
