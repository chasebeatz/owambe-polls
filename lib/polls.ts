import type { SupabaseClient } from '@supabase/supabase-js'

export const CODE = /^[a-z0-9]{6}$/

export type Result = { option_id: number; label: string; votes: number | null }

export type PollState = {
  is_open: boolean
  closes_at: string | null
  results_hidden: boolean
}

/** Open right now: not closed by the host, and the timer (if any) hasn't run out. */
export function isOpenNow(poll: Pick<PollState, 'is_open' | 'closes_at'>, now = Date.now()) {
  return poll.is_open && (!poll.closes_at || new Date(poll.closes_at).getTime() > now)
}

/** The option(s) with the most votes; empty when nobody has voted. */
export function winners(results: Result[]) {
  const top = Math.max(0, ...results.map((r) => r.votes ?? 0))
  return top === 0 ? [] : results.filter((r) => r.votes === top)
}

export async function loadResults(supabase: SupabaseClient, pollId: number) {
  const [{ data, error }, { count }] = await Promise.all([
    supabase
      .from('poll_results')
      .select('option_id, label, votes')
      .eq('poll_id', pollId)
      .order('position', { ascending: true }),
    // Counted separately so the total still shows while results are hidden.
    supabase.from('votes').select('id', { count: 'exact', head: true }).eq('poll_id', pollId),
  ])
  return { results: (data ?? []) as Result[], total: count ?? 0, error }
}
