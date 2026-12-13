import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import GuestFrame from '@/components/GuestFrame'
import PollScreen from '@/components/PollScreen'
import RefreshOnEventChange from '@/components/RefreshOnEventChange'
import { loadEventWithCurrentPoll } from '@/lib/events'
import { CODE } from '@/lib/polls'
import { createClient } from '@/lib/supabase/server'

// Guests scan one QR code for the whole night; this page follows the host's current poll.
export default async function EventPage(props: PageProps<'/e/[code]'>) {
  await connection()

  const { code } = await props.params
  const searchParams = await props.searchParams
  if (!CODE.test(code)) notFound()

  const supabase = await createClient()
  const loaded = await loadEventWithCurrentPoll(supabase, code)
  if (!loaded) notFound()
  const { event, poll } = loaded

  return (
    <GuestFrame>
      <RefreshOnEventChange eventId={event.id} currentPollId={poll?.id ?? null} />
      {poll ? (
        <PollScreen key={poll.id} poll={poll} back={`/e/${code}`} searchParams={searchParams} eyebrow={event.name} />
      ) : (
        <div className="card-dark px-6 py-12 text-center">
          <p className="font-display text-sm font-bold uppercase tracking-[0.25em] text-coral-400">{event.name}</p>
          <p className="mt-6 text-7xl" aria-hidden="true">🎶</p>
          <h1 className="font-display mt-6 text-3xl font-black text-gold-400">You&apos;re in!</h1>
          <p className="mt-3 text-lg font-semibold text-cream-100">
            Keep this page open. The first poll will pop up here by itself.
          </p>
        </div>
      )}
    </GuestFrame>
  )
}
