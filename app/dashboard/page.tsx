import Link from 'next/link'
import { Suspense } from 'react'

import { createClient } from '@/lib/supabase/server'

import { logOut } from '../actions'
import Brand from '../brand'
import CopyButton from './copy-button'
import NewPollForm from './new-poll-form'
import ToggleOpenButton from './toggle-open-button'

export default function DashboardPage() {
  return (
    <main className="flex flex-1 flex-col bg-gradient-to-br from-fuchsia-600 via-orange-500 to-yellow-400 px-5 py-8 font-sans sm:px-8">
      <div className="mx-auto w-full max-w-3xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Brand />
          <Suspense fallback={<p className="text-white/80">Loading…</p>}>
            <HostBar />
          </Suspense>
        </header>

        <NewPollForm />

        <section>
          <h2 className="mb-4 text-3xl font-black tracking-tight text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.2)]">
            My polls
          </h2>
          <Suspense fallback={<p className="rounded-3xl bg-white/80 p-6 font-semibold text-zinc-700">Loading your polls…</p>}>
            <MyPolls />
          </Suspense>
        </section>
      </div>
    </main>
  )
}

async function HostBar() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="flex flex-wrap items-center gap-3 text-white">
      <p className="font-semibold">
        Logged in as <span className="font-black">{user?.email}</span>
      </p>
      <form action={logOut}>
        <button className="rounded-full border-2 border-white px-4 py-1.5 text-sm font-black text-white transition hover:bg-white hover:text-fuchsia-700">
          Log out
        </button>
      </form>
    </div>
  )
}

async function MyPolls() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  // Polls are readable by everyone, so filter to this host's own polls on purpose.
  const { data: polls, error } = await supabase
    .from('polls')
    .select('id, code, question, is_open, created_at')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    return <p className="rounded-3xl bg-white p-6 font-semibold text-red-700">Could not load your polls. Please refresh.</p>
  }

  if (!polls || polls.length === 0) {
    return (
      <p className="rounded-3xl bg-white/90 p-6 text-lg font-semibold text-zinc-700">
        No polls yet. Make your first one above!
      </p>
    )
  }

  return (
    <ul className="space-y-4">
      {polls.map((poll) => {
        const sharePath = `/p/${poll.code}`
        return (
          <li key={poll.id} className="rounded-3xl bg-white p-5 text-zinc-900 shadow-[0_6px_0_rgba(0,0,0,0.15)] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-xl font-black sm:text-2xl">{poll.question}</h3>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-sm font-black uppercase tracking-wider ${
                  poll.is_open ? 'bg-lime-300 text-lime-950' : 'bg-zinc-300 text-zinc-700'
                }`}
              >
                {poll.is_open ? 'Open' : 'Closed'}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link href={sharePath} className="font-mono text-lg font-bold text-fuchsia-700 underline underline-offset-4">
                {sharePath}
              </Link>
              <CopyButton path={sharePath} />
            </div>

            <div className="mt-4 flex flex-wrap items-start gap-3 border-t-2 border-zinc-100 pt-4">
              <ToggleOpenButton pollId={poll.id} isOpen={poll.is_open} />
              <Link
                href={`${sharePath}/present`}
                className="ml-auto rounded-full bg-black px-5 py-2 font-black text-yellow-300 transition hover:bg-zinc-800"
              >
                Present →
              </Link>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
