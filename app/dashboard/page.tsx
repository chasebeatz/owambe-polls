import Link from 'next/link'
import { Suspense } from 'react'

import Countdown from '@/components/Countdown'
import Logo from '@/components/Logo'
import { isOpenNow } from '@/lib/polls'

import { logOut } from '../actions'
import ActionButton from './action-button'
import {
  deleteEvent,
  deletePoll,
  nextPoll,
  setPollOpen,
  setPollTimer,
  setResultsHidden,
  showPoll,
} from './actions'
import CopyButton from './copy-button'
import { type HostEvent, type HostPoll, loadDashboard } from './data'
import NewEventForm from './new-event-form'
import NewPollForm from './new-poll-form'
import PartyBackdrop from '@/components/PartyBackdrop'

export default function DashboardPage() {
  return (
    <main className="ankara-page flex flex-1 flex-col">
      <PartyBackdrop />
      <div className="ankara-strip" />
      <div className="mx-auto w-full max-w-6xl space-y-10 px-5 py-8 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Logo />
          <Suspense fallback={<p className="text-cream-100/70">Loading…</p>}>
            <HostBar />
          </Suspense>
        </header>

        <div>
          <p className="font-display text-sm font-bold uppercase tracking-[0.25em] text-coral-400">Host dashboard</p>
          <h1 className="font-display mt-2 text-[clamp(2rem,5vw,3.5rem)] font-black leading-tight">
            Your owambe <span className="text-gold-400">control room</span>
          </h1>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
          <Suspense fallback={<Skeleton tall />}>
            <NewPollSection />
          </Suspense>
          <Suspense fallback={<Skeleton tall />}>
            <EventsSection />
          </Suspense>
        </div>

        <section>
          <h2 className="font-display mb-5 text-3xl font-black">My polls</h2>
          <Suspense fallback={<Skeleton />}>
            <MyPolls />
          </Suspense>
        </section>
      </div>
      <div className="ankara-strip rotate-180" />
    </main>
  )
}

function Skeleton({ tall = false }: { tall?: boolean }) {
  return <div className={`card-dark animate-pulse ${tall ? 'h-96' : 'h-40'}`} aria-label="Loading" />
}

async function HostBar() {
  const { user } = await loadDashboard()
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="font-semibold text-cream-100">
        Logged in as <span className="font-bold text-gold-300">{user?.email}</span>
      </p>
      <form action={logOut}>
        <button className="btn btn-plum btn-sm border-gold-400/70">Log out</button>
      </form>
    </div>
  )
}

async function NewPollSection() {
  const { events } = await loadDashboard()
  return <NewPollForm events={events.map(({ id, name }) => ({ id, name }))} />
}

// ---------------------------------------------------------------------------
// Events: one QR code for the night, the host moves everyone along
// ---------------------------------------------------------------------------

async function EventsSection() {
  const { events, polls } = await loadDashboard()

  return (
    <section className="card-dark space-y-6 p-6 sm:p-7">
      <div>
        <h2 className="font-display text-2xl font-black text-cream-50">
          Events <span aria-hidden="true">🎊</span>
        </h2>
        <p className="mt-1 text-cream-100/80">
          Group polls into one night. Guests scan a single QR code and their phones follow you to each new poll.
        </p>
      </div>

      <NewEventForm />

      {events.length === 0 ? null : (
        <ul className="space-y-5">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              polls={polls.filter((p) => p.event_id === event.id).sort((a, b) => a.created_at.localeCompare(b.created_at))}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function EventCard({ event, polls }: { event: HostEvent; polls: HostPoll[] }) {
  const link = `/e/${event.code}`
  return (
    <li className="rounded-3xl border-2 border-gold-400/40 bg-plum-800/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-display text-xl font-black text-gold-400">{event.name}</h3>
        <ActionButton
          action={deleteEvent.bind(null, event.id)}
          confirmText={`Delete the event "${event.name}"? Its polls will stay on your dashboard.`}
          pendingText="Deleting…"
          className="btn btn-plum btn-sm border-coral-400 text-coral-400"
        >
          Delete
        </ActionButton>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Link href={link} className="font-mono font-bold text-teal-400 underline underline-offset-4">
          {link}
        </Link>
        <CopyButton path={link} />
      </div>

      {polls.length === 0 ? (
        <p className="mt-4 text-sm text-cream-100/80">No polls yet. Pick this event under &quot;Add to event&quot; when you make a poll.</p>
      ) : (
        <ol className="mt-4 space-y-2">
          {polls.map((poll, i) => {
            const onScreen = poll.id === event.current_poll_id
            return (
              <li
                key={poll.id}
                className={`flex items-center justify-between gap-3 rounded-2xl px-3 py-2 ${
                  onScreen ? 'bg-gold-400 text-plum-950' : 'bg-plum-950/50 text-cream-50'
                }`}
              >
                <span className="min-w-0 truncate font-semibold">
                  <span className="font-display mr-2 font-black">{i + 1}.</span>
                  {poll.question}
                </span>
                {onScreen ? (
                  <span className="badge shrink-0 bg-plum-950 text-gold-400">📺 On screen</span>
                ) : (
                  <ActionButton action={showPoll.bind(null, event.id, poll.id)} pendingText="…" className="btn btn-cream btn-sm shrink-0">
                    Show
                  </ActionButton>
                )}
              </li>
            )
          })}
        </ol>
      )}

      <div className="mt-5 flex flex-wrap items-start gap-3">
        <ActionButton action={nextPoll.bind(null, event.id)} pendingText="Moving…" className="btn btn-gold btn-sm">
          {event.current_poll_id ? 'Next poll →' : 'Start first poll ▶'}
        </ActionButton>
        <Link href={`${link}/present`} className="btn btn-coral btn-sm">
          Present event 📺
        </Link>
      </div>
    </li>
  )
}

// ---------------------------------------------------------------------------
// My polls
// ---------------------------------------------------------------------------

async function MyPolls() {
  const { user, polls, events, error } = await loadDashboard()
  if (!user) return null

  if (error) {
    return <p className="card p-6 font-bold text-coral-500">Could not load your polls. Please refresh.</p>
  }

  if (polls.length === 0) {
    return (
      <div className="card-dark px-6 py-10 text-center">
        <p className="text-5xl" aria-hidden="true">
          🎤
        </p>
        <p className="font-display mt-4 text-xl font-black text-gold-400">No polls yet</p>
        <p className="mt-2 text-cream-100">Make your first one above. Whose jollof wins?</p>
      </div>
    )
  }

  const eventNames = new Map(events.map((e) => [e.id, e.name]))

  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {polls.map((poll) => (
        <PollCard key={poll.id} poll={poll} eventName={poll.event_id ? eventNames.get(poll.event_id) : undefined} />
      ))}
    </ul>
  )
}

function PollCard({ poll, eventName }: { poll: HostPoll; eventName?: string }) {
  const sharePath = `/p/${poll.code}`
  const open = isOpenNow(poll)

  return (
    <li className="card flex flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        {open ? (
          poll.closes_at ? (
            <span className="badge bg-coral-500 text-cream-50">
              <Countdown closesAt={poll.closes_at} doneText="Closed" />
            </span>
          ) : (
            <span className="badge bg-leaf-400 text-plum-950">● Open</span>
          )
        ) : (
          <span className="badge bg-plum-900 text-cream-100">🔒 Closed</span>
        )}
        {poll.results_hidden ? <span className="badge bg-plum-700 text-gold-300">🤫 Results hidden</span> : null}
        {eventName ? <span className="badge bg-gold-300 text-plum-900">🎊 {eventName}</span> : null}
      </div>

      <h3 className="font-display mt-4 break-words text-xl font-black leading-snug sm:text-2xl">{poll.question}</h3>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link href={sharePath} className="font-mono text-lg font-bold text-plum-700 underline underline-offset-4">
          {sharePath}
        </Link>
        <CopyButton path={sharePath} />
      </div>

      <div className="mt-5 space-y-4 border-t-[3px] border-dashed border-plum-900/15 pt-5">
        <div className="flex flex-wrap items-start gap-2">
          {open ? (
            <ActionButton action={setPollOpen.bind(null, poll.id, false)} className="btn btn-coral btn-sm">
              Close voting
            </ActionButton>
          ) : (
            <ActionButton action={setPollOpen.bind(null, poll.id, true)} className="btn btn-teal btn-sm">
              Reopen
            </ActionButton>
          )}
          {poll.results_hidden ? (
            <ActionButton action={setResultsHidden.bind(null, poll.id, false)} className="btn btn-gold btn-sm">
              🎉 Reveal results
            </ActionButton>
          ) : (
            <ActionButton action={setResultsHidden.bind(null, poll.id, true)} className="btn btn-cream btn-sm">
              🤫 Hide results
            </ActionButton>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-xs font-bold uppercase tracking-[0.15em] text-plum-700">Timer</span>
          {[1, 2, 5].map((m) => (
            <ActionButton key={m} action={setPollTimer.bind(null, poll.id, m)} pendingText="…" className="btn btn-cream btn-sm">
              {m} min
            </ActionButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ActionButton
            action={deletePoll.bind(null, poll.id)}
            confirmText={`Delete "${poll.question}"? Its votes will be deleted too. This can't be undone.`}
            pendingText="Deleting…"
            className="btn btn-sm border-coral-500 bg-transparent text-coral-500 shadow-none"
          >
            Delete
          </ActionButton>
          <Link href={`${sharePath}/present`} className="btn btn-plum btn-sm">
            Present 📺
          </Link>
        </div>
      </div>
    </li>
  )
}
