import type { NextRequest } from 'next/server'

import { createClient } from '@/lib/supabase/server'

const CODE = /^[a-z0-9]{6}$/

// Public JSON results for a poll, e.g. for the WhatsApp bot:
// GET /api/polls/abc123 -> { code, question, is_open, total, options: [{ label, votes }] }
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
    .select('id, code, question, is_open')
    .eq('code', code)
    .maybeSingle()

  if (pollError) return Response.json({ error: 'Could not load the poll' }, { status: 500, headers })
  if (!poll) return Response.json({ error: 'Poll not found' }, { status: 404, headers })

  const { data: rows, error: resultsError } = await supabase
    .from('poll_results')
    .select('label, votes')
    .eq('poll_id', poll.id)
    .order('position', { ascending: true })

  if (resultsError) return Response.json({ error: 'Could not load the results' }, { status: 500, headers })

  const options = (rows ?? []).map((r) => ({ label: r.label as string, votes: r.votes as number }))
  const total = options.reduce((sum, o) => sum + o.votes, 0)

  return Response.json(
    { code: poll.code, question: poll.question, is_open: poll.is_open, total, options },
    { headers }
  )
}
