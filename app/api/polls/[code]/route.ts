import type { NextRequest } from 'next/server'

import { CODE, isOpenNow, loadResults } from '@/lib/polls'
import { createClient } from '@/lib/supabase/server'

// Public JSON results for a poll, e.g. for the WhatsApp bot:
// GET /api/polls/abc123 ->
//   { code, question, is_open, closes_at, results_hidden, total, options: [{ label, votes }] }
// While the host is hiding the results, each option's votes is null (the total still shows).
export async function GET(_request: NextRequest, ctx: RouteContext<'/api/polls/[code]'>) {
  const { code } = await ctx.params
  const headers = {
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  }

  if (!CODE.test(code)) {
    return Response.json({ error: 'Poll not found' }, { status: 404, headers })
  }

  const supabase = await createClient()
  const { data: poll, error: pollError } = await supabase
    .from('polls')
    .select('id, code, question, is_open, closes_at, results_hidden')
    .eq('code', code)
    .maybeSingle()

  if (pollError) return Response.json({ error: 'Could not load the poll' }, { status: 500, headers })
  if (!poll) return Response.json({ error: 'Poll not found' }, { status: 404, headers })

  const { results, total, error } = await loadResults(supabase, poll.id)
  if (error) return Response.json({ error: 'Could not load the results' }, { status: 500, headers })

  return Response.json(
    {
      code: poll.code,
      question: poll.question,
      is_open: isOpenNow(poll),
      closes_at: poll.closes_at,
      results_hidden: poll.results_hidden,
      total,
      options: results.map((r) => ({ label: r.label, votes: poll.results_hidden ? null : r.votes })),
    },
    { headers }
  )
}
