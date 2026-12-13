'use client'

import { useActionState } from 'react'

import Brand from '../brand'
import { authenticate } from './actions'

export default function LoginPage() {
  const [state, action, isPending] = useActionState(authenticate, { message: '' })

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-fuchsia-600 via-orange-500 to-yellow-400 px-5 py-10 font-sans">
      <div className="mb-8">
        <Brand />
      </div>

      <section className="w-full max-w-md rounded-3xl bg-white p-7 text-zinc-900 shadow-[0_10px_0_rgba(0,0,0,0.25)] sm:p-10">
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Hosts, come in!</h1>
        <p className="mt-3 text-base text-zinc-600">
          Log in to make and present your polls. New here? Enter your details and tap{' '}
          <strong className="text-zinc-900">Create an account</strong>.
        </p>

        <form action={action} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-bold uppercase tracking-wider text-fuchsia-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              className="w-full rounded-2xl border-2 border-zinc-300 px-4 py-3 text-lg outline-none transition focus:border-fuchsia-600 focus:ring-4 focus:ring-fuchsia-200"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-bold uppercase tracking-wider text-fuchsia-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              aria-describedby="password-help"
              className="w-full rounded-2xl border-2 border-zinc-300 px-4 py-3 text-lg outline-none transition focus:border-fuchsia-600 focus:ring-4 focus:ring-fuchsia-200"
            />
            <p id="password-help" className="mt-2 text-sm text-zinc-500">
              Creating an account? Use at least 8 characters.
            </p>
          </div>

          {state.message ? (
            <p
              role="alert"
              className="rounded-2xl border-2 border-red-300 bg-red-50 px-4 py-3 font-semibold text-red-700"
            >
              {state.message}
            </p>
          ) : null}

          <div className="space-y-3 pt-2">
            <button
              name="intent"
              value="login"
              disabled={isPending}
              className="w-full rounded-full bg-black px-6 py-4 text-xl font-black text-yellow-300 shadow-[0_6px_0_rgba(0,0,0,0.25)] transition hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0.5 disabled:cursor-wait disabled:opacity-60"
            >
              {isPending ? 'Please wait…' : 'Log in'}
            </button>
            <button
              name="intent"
              value="signup"
              disabled={isPending}
              className="w-full rounded-full border-4 border-black bg-yellow-300 px-6 py-3 text-xl font-black text-black transition hover:bg-yellow-200 disabled:cursor-wait disabled:opacity-60"
            >
              Create an account
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}
