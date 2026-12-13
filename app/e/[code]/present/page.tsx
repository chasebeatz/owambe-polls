import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import PresentScreen from '@/components/PresentScreen'
import RefreshOnEventChange from '@/components/RefreshOnEventChange'
import { loadEventWithCurrentPoll } from '@/lib/events'
import { siteOrigin } from '@/lib/origin'
import { CODE } from '@/lib/polls'
import { createClient } from '@/lib/supabase/server'

// The big screen for a whole event: one QR code, and it follows the host's current poll.
export default async function EventPresentPage(props: PageProps<'/e/[code]/present'>) {
  await connection()

  const { code } = await props.params
  if (!CODE.test(code)) notFound()

  const supabase = await createClient()
  const loaded = await loadEventWithCurrentPoll(supabase, code)
  if (!loaded) notFound()
  const { event, poll } = loaded

  return (
    <>
      <RefreshOnEventChange eventId={event.id} currentPollId={poll?.id ?? null} />
      <PresentScreen key={poll?.id ?? 'waiting'} poll={poll} shareUrl={`${await siteOrigin()}/e/${code}`} eyebrow={event.name} />
    </>
  )
}
