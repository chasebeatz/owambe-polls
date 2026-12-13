import { cookies } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'

import { createClient } from '@/lib/supabase/server'

import Celebration from './celebration'
import LiveResults, { type Result } from '@/components/LiveResults'
import VoteButtons from './vote-buttons'

const CODE = /^[a-z0-9]{6}$/

// Messages the vote action can send back through the address (?error=...).
const errors: Record<string, string> = {
  voted: "You've already voted on this poll.",
  closed: 'This poll is closed.',
}


export default async function PollPage(props: PageProps<'/p/[code]'>) {
  await connection()

  const { code } = await props.params
  const searchParams = await props.searchParams
  if (!CODE.test(code)) notFound()

  const supabase = await createClient()
  const { data: poll } = await supabase
    .from('polls')
    .select('id, question, is_open, options(id, label, position)')
    .eq('code', code)
    .order('position', { referencedTable: 'options', ascending: true })
    .maybeSingle()

  if (!poll) notFound()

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

  const justVoted = searchParams.voted === '1' && hasVoted
  const errorKey = typeof searchParams.error === 'string' ? searchParams.error : ''
  const errorMessage = errors[errorKey]
  const showResults = hasVoted || !poll.is_open || errorKey === 'voted'

  return (
    <main className="flex flex-1 flex-col bg-gradient-to-br from-fuchsia-600 via-orange-500 to-yellow-400 px-5 py-8 font-sans text-white sm:py-12">
      {justVoted ? <Celebration /> : null}

      <div className="mx-auto w-full max-w-2xl">
        <Link href="/" className="text-lg font-black tracking-tight">
          🎉 Owambe Polls
        </Link>

        <h1 className="mt-6 text-[clamp(2.25rem,9vw,4.5rem)] font-black leading-[1.05] tracking-tight drop-shadow-[0_4px_0_rgba(0,0,0,0.2)]">
          {poll.question}
        </h1>

        {justVoted ? (
          <p role="status" className="mt-6 rounded-3xl bg-black px-6 py-4 text-2xl font-black text-yellow-300">
            Vote counted! 🥳 Here&apos;s how it&apos;s going:
          </p>
        ) : null}

        {errorMessage ? (
          <p role="alert" className="mt-6 rounded-3xl bg-white px-6 py-4 text-xl font-black text-red-600">
            {errorMessage}
          </p>
        ) : null}

        <div className="mt-8">
          {showResults ? (
            <Results pollId={poll.id} isOpen={poll.is_open} />
          ) : (
            <>
              <p className="mb-5 text-xl font-bold">Tap your answer 👇🏾</p>
              <VoteButtons code={code} options={poll.options.map(({ id, label }) => ({ id, label }))} />
            </>
          )}
        </div>
      </div>
    </main>
  )
}

async function Results({ pollId, isOpen }: { pollId: number; isOpen: boolean }) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('poll_results')
    .select('option_id, label, votes')
    .eq('poll_id', pollId)
    .order('position', { ascending: true })

  if (error) {
    return <p className="rounded-3xl bg-white p-6 font-bold text-red-600">Could not load the results. Please refresh.</p>
  }

  // The first numbers come from the server; LiveResults keeps them moving.
  return <LiveResults pollId={pollId} initialResults={(data ?? []) as Result[]} initialOpen={isOpen} />
}
