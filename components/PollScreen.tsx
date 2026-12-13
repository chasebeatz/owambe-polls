import { cookies } from 'next/headers'

import { isOpenNow, loadResults, type PollState } from '@/lib/polls'
import { createClient } from '@/lib/supabase/server'

import Celebration from './Celebration'
import Countdown from './Countdown'
import LiveResults from './LiveResults'
import { ReactionBar } from './Reactions'
import VoteButtons from './VoteButtons'

export type GuestPoll = PollState & {
  id: number
  code: string
  question: string
  options: { id: number; label: string; position: number }[]
}

// Messages the vote action can send back through the address (?error=...&poll=...).
const errors: Record<string, string> = {
  voted: "You've already voted on this poll.",
  closed: 'This poll is closed.',
}

type SearchParams = Record<string, string | string[] | undefined>

/**
 * What a guest sees for one poll: big buttons to vote, then live results.
 * Used by the poll page (/p/code) and the event page (/e/code).
 */
export default async function PollScreen({
  poll,
  back,
  searchParams,
  eyebrow,
}: {
  poll: GuestPoll
  /** Page to return to after voting. */
  back: string
  searchParams: SearchParams
  eyebrow?: string
}) {
  const supabase = await createClient()

  // Has this browser already voted on this poll?
  const voterId = (await cookies()).get('voter_id')?.value
  let hasVoted = false
  if (voterId) {
    const { data: myVote } = await supabase
      .from('votes')
      .select('id')
      .eq('poll_id', poll.id)
      .eq('voter_id', voterId)
      .maybeSingle()
    hasVoted = Boolean(myVote)
  }

  const justVoted = searchParams.voted === poll.code && hasVoted
  const errorKey = searchParams.poll === poll.code && typeof searchParams.error === 'string' ? searchParams.error : ''
  const errorMessage = errors[errorKey]
  const open = isOpenNow(poll)
  const showResults = hasVoted || !open || errorKey === 'voted'

  const state: PollState = { is_open: poll.is_open, closes_at: poll.closes_at, results_hidden: poll.results_hidden }
  const { results, total } = showResults ? await loadResults(supabase, poll.id) : { results: [], total: 0 }

  return (
    <div className="space-y-7">
      {justVoted ? <Celebration /> : null}

      <div>
        {eyebrow ? (
          <p className="font-display mb-3 text-sm font-bold uppercase tracking-[0.25em] text-coral-400">{eyebrow}</p>
        ) : null}
        <h1 className="font-display break-words text-[clamp(2rem,8vw,4rem)] font-black leading-[1.05] text-cream-50">
          {poll.question}
        </h1>
      </div>

      {justVoted ? (
        <p role="status" className="card font-display px-6 py-4 text-xl font-black">
          Vote counted! 🥳 <span className="font-sans font-semibold">Now hype the screen 👇🏾</span>
        </p>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="font-display rounded-3xl border-[3px] border-plum-950 bg-coral-500 px-6 py-4 text-lg font-black text-cream-50">
          {errorMessage}
        </p>
      ) : null}

      {showResults ? (
        <LiveResults
          pollId={poll.id}
          initialResults={results}
          initialTotal={total}
          initialState={state}
          initialOpen={open}
        />
      ) : (
        <div>
          {poll.closes_at ? (
            <p className="glow-pulse font-display mb-4 inline-flex items-center gap-2 rounded-full border-2 border-plum-950 bg-coral-500 px-4 py-1.5 text-lg font-black text-cream-50">
              Closes in <Countdown closesAt={poll.closes_at} doneText="now!" />
            </p>
          ) : null}
          <p className="mb-4 text-lg font-bold text-gold-300">Tap your answer 👇🏾</p>
          <VoteButtons code={poll.code} back={back} options={poll.options} />
        </div>
      )}

      <ReactionBar pollId={poll.id} />
    </div>
  )
}
